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

func (d *Dialog) Message(options runtime.MessageDialogOptions) (res string, err error) {
	return runtime.MessageDialog(d.ctx, options)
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
