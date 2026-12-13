package services

import (
	"bufio"
	"bytes"
	"errors"
	"fmt"
	"io"
	"os/exec"
	"strings"
	"sync"
	"syscall"

	"github.com/mattn/go-shellwords"
	"github.com/wailsapp/wails/v3/pkg/application"
)

var cmds = &sync.Map{}

type CommandService struct {
	app *application.App
}

func NewCommandService(app *application.App) *CommandService {
	return &CommandService{app}
}

// Run a command and return its output.
func (s *CommandService) Run(cmd string) (out string, err error) {
	args, err := shellwords.Parse(cmd)
	if err != nil {
		return out, err
	}

	command := exec.Command(args[0], args[1:]...)
	var bufout bytes.Buffer
	command.Stdout = &bufout
	command.Stderr = &bufout

	err = command.Run()
	out = strings.TrimSpace(bufout.String())
	if err != nil {
		return out, errors.New(strings.TrimSpace(out + "\n" + err.Error()))
	}
	return out, nil
}

type OutputEvent struct {
	Line string `json:"line"`
}

// Run a long-lived command, with the option to pause, resume and cancel it, as well as subscribing to its output events.
func (s *CommandService) RunLongLived(id string, cmd string) (out string, err error) {
	args, err := shellwords.Parse(cmd)
	if err != nil {
		return out, err
	}

	command := exec.Command(args[0], args[1:]...)
	stdout, err := command.StdoutPipe()
	if err != nil {
		return out, err
	}
	stderr, err := command.StderrPipe()
	if err != nil {
		return out, err
	}
	if err := command.Start(); err != nil {
		return out, err
	}

	// Atomically claim the id. If another window is already running a process with this id, kill the new process instead of silently orphaning the existing one.
	if _, loaded := cmds.LoadOrStore(id, command); loaded {
		command.Process.Kill()
		command.Wait()
		return out, fmt.Errorf("command id %q is already running", id)
	}
	defer cmds.Delete(id)

	eventId := id + ":output"
	var wg sync.WaitGroup
	var linesMu sync.Mutex
	var lines []string

	scan := func(r io.Reader) {
		defer wg.Done()
		sc := bufio.NewScanner(r)
		sc.Buffer(make([]byte, 64*1024), 1024*1024) // Allow long lines
		for sc.Scan() {
			line := sc.Text()
			linesMu.Lock()
			lines = append(lines, line)
			linesMu.Unlock()
			s.app.Event.Emit(eventId, &OutputEvent{Line: line})
		}
	}

	// Drain stdout and stderr concurrently
	wg.Add(2)
	go scan(stdout)
	go scan(stderr)
	err = command.Wait()
	wg.Wait()

	out = strings.Join(lines, "\n")
	out = strings.TrimSpace(out)
	if err != nil {
		return out, errors.New(strings.TrimSpace(out + "\n" + err.Error()))
	}
	return out, nil
}

func signal(id string, op func(command *exec.Cmd) error) error {
	value, ok := cmds.Load(id)
	if !ok {
		return errors.New("command id not found")
	}
	command := value.(*exec.Cmd)
	err := op(command)
	return err
}

func (s *CommandService) Pause(id string) error {
	return signal(id, func(command *exec.Cmd) error {
		return command.Process.Signal(syscall.SIGSTOP)
	})
}

func (s *CommandService) Resume(id string) error {
	return signal(id, func(command *exec.Cmd) error {
		return command.Process.Signal(syscall.SIGCONT)
	})
}

func (s *CommandService) Cancel(id string) error {
	return signal(id, func(command *exec.Cmd) error {
		return command.Process.Kill()
	})
}

func (s *CommandService) HasActiveCommands() bool {
	res := false
	cmds.Range(func(_, _ interface{}) bool {
		res = true
		return false
	})
	return res
}
