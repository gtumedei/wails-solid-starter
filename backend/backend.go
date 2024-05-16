package backend

import "github.com/gtumedei/wails-solid-starter/backend/internal"

func Bootstrap(appName string) (*internal.App, *internal.Command, *internal.Dialog, *internal.FileStore) {
	app, err := internal.LoadApp(appName)
	if err != nil {
		panic(err)
	}

	cmd := internal.NewCommand()
	dialog := internal.NewDialog(appName)
	fs := internal.NewFileStore(appName)

	return app, cmd, dialog, fs
}
