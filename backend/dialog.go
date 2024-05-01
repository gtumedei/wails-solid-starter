package backend

import (
	"context"

	"github.com/wailsapp/wails/v2/pkg/runtime"
)

const title = "wails-solid-starter"

type Dialog struct {
	ctx context.Context
}

func NewDialog() *Dialog {
	return &Dialog{}
}

func (d *Dialog) Startup(ctx context.Context) {
	d.ctx = ctx
}

func (d *Dialog) Info(message string) error {
	_, err := runtime.MessageDialog(d.ctx, runtime.MessageDialogOptions{
		Type:    runtime.InfoDialog,
		Title:   title,
		Message: message,
	})
	return err
}

func (d *Dialog) Warning(message string) error {
	_, err := runtime.MessageDialog(d.ctx, runtime.MessageDialogOptions{
		Type:    runtime.WarningDialog,
		Title:   title,
		Message: message,
	})
	return err
}

func (d *Dialog) Error(message string) error {
	_, err := runtime.MessageDialog(d.ctx, runtime.MessageDialogOptions{
		Type:    runtime.ErrorDialog,
		Title:   title,
		Message: message,
	})
	return err
}

func (d *Dialog) Question(message string) (string, error) {
	return runtime.MessageDialog(d.ctx, runtime.MessageDialogOptions{
		Type:          runtime.QuestionDialog,
		Title:         title,
		Message:       message,
		Buttons:       []string{"Yes", "No"},
		DefaultButton: "Yes",
		CancelButton:  "No",
	})
}

func (d *Dialog) OpenDirectory() (string, error) {
	return runtime.OpenDirectoryDialog(d.ctx, runtime.OpenDialogOptions{
		Title: title,
	})
}
