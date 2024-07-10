package bindings

import (
	"context"

	"github.com/wailsapp/wails/v2/pkg/runtime"
)

type Dialog struct {
	appName string
	ctx     context.Context
}

func NewDialog(appName string) *Dialog {
	return &Dialog{appName, context.TODO()}
}

func (d *Dialog) Startup(ctx context.Context) {
	d.ctx = ctx
}

func (d *Dialog) Info(message string) error {
	_, err := runtime.MessageDialog(d.ctx, runtime.MessageDialogOptions{
		Type:    runtime.InfoDialog,
		Title:   d.appName,
		Message: message,
	})
	return err
}

func (d *Dialog) Warning(message string) error {
	_, err := runtime.MessageDialog(d.ctx, runtime.MessageDialogOptions{
		Type:    runtime.WarningDialog,
		Title:   d.appName,
		Message: message,
	})
	return err
}

func (d *Dialog) Error(message string) error {
	_, err := runtime.MessageDialog(d.ctx, runtime.MessageDialogOptions{
		Type:    runtime.ErrorDialog,
		Title:   d.appName,
		Message: message,
	})
	return err
}

func (d *Dialog) Question(message string) (string, error) {
	return runtime.MessageDialog(d.ctx, runtime.MessageDialogOptions{
		Type:          runtime.QuestionDialog,
		Title:         d.appName,
		Message:       message,
		Buttons:       []string{"Yes", "No"},
		DefaultButton: "Yes",
		CancelButton:  "No",
	})
}

func (d *Dialog) OpenDirectory() (string, error) {
	return runtime.OpenDirectoryDialog(d.ctx, runtime.OpenDialogOptions{
		Title: d.appName,
	})
}
