package bindings

import (
	"context"

	"github.com/wailsapp/wails/v2/pkg/runtime"
)

type Dialog struct {
	appName string
	appIcon []byte
	ctx     context.Context
}

func NewDialog(appName string, appIcon []byte) *Dialog {
	return &Dialog{appName, appIcon, context.TODO()}
}

func (d *Dialog) Startup(ctx context.Context) {
	d.ctx = ctx
}

type MessageDialogOptions struct {
	Type          runtime.DialogType
	Title         string
	Message       string
	Buttons       []string
	DefaultButton string
	CancelButton  string
}

func (d *Dialog) Message(options MessageDialogOptions) (res string, err error) {
	return runtime.MessageDialog(d.ctx, runtime.MessageDialogOptions{
		Type:          options.Type,
		Title:         options.Title,
		Message:       options.Message,
		Buttons:       options.Buttons,
		DefaultButton: options.DefaultButton,
		CancelButton:  options.CancelButton,
		Icon:          d.appIcon,
	})
}

func (d *Dialog) OpenDirectory(options runtime.OpenDialogOptions) (path string, err error) {
	return runtime.OpenDirectoryDialog(d.ctx, options)
}

func (d *Dialog) OpenFile(options runtime.OpenDialogOptions) (path string, err error) {
	return runtime.OpenFileDialog(d.ctx, options)
}

func (d *Dialog) OpenMultipleFiles(options runtime.OpenDialogOptions) (paths []string, err error) {
	return runtime.OpenMultipleFilesDialog(d.ctx, options)
}
