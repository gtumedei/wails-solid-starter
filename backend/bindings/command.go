package bindings

import (
	"bufio"
	"bytes"
	"context"
	"errors"
	"os/exec"
	"strings"
	"sync"
	"syscall"

	"github.com/mattn/go-shellwords"
	"github.com/wailsapp/wails/v2/pkg/runtime"
)

var cmds *sync.Map

type Command struct {
	ctx context.Context
}

func NewCommand() *Command {
	return &Command{}
}

func (c *Command) Startup(ctx context.Context) {
	c.ctx = ctx
}

// Run a command and return its output
func (c *Command) Run(cmd string) (out string, err error) {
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

// Run a long-lived command, with the option to pause, resume and cancel it,
// as well as subscribing to its output events.
func (c *Command) RunLongLived(id string, cmd string) (out string, err error) {
	args, err := shellwords.Parse(cmd)
	if err != nil {
		return out, err
	}

	command := exec.Command(args[0], args[1:]...)
	stdout, err := command.StdoutPipe()
	if err != nil {
		return out, err
	}
	var bufout bytes.Buffer
	command.Stderr = &bufout
	command.Start()

	// Store the command
	if cmds == nil {
		cmds = &sync.Map{}
	}
	cmds.Store(id, command)

	scanner := bufio.NewScanner(stdout)
	eventId := id + ":output"
	for scanner.Scan() {
		line := scanner.Text()
		out = out + "\n" + line
		runtime.EventsEmit(c.ctx, eventId, &OutputEvent{
			Line: line,
		})
	}

	err = command.Wait()
	cmds.Delete(id)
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

func (c *Command) Pause(id string) error {
	return signal(id, func(command *exec.Cmd) error {
		return command.Process.Signal(syscall.SIGSTOP)
	})
}

func (c *Command) Resume(id string) error {
	return signal(id, func(command *exec.Cmd) error {
		return command.Process.Signal(syscall.SIGCONT)
	})
}

func (c *Command) Cancel(id string) error {
	return signal(id, func(command *exec.Cmd) error {
		return command.Process.Kill()
	})
}

func (c *Command) HasActiveCommands() bool {
	length := 0
	cmds.Range(func(_, _ interface{}) bool {
		length++
		return true
	})
	return length > 0
}
