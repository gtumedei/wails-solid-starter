package backend

import "github.com/gtumedei/wails-solid-starter/backend/bindings"

func Bootstrap(appName string, appIcon []byte) (*bindings.App, *bindings.Command, *bindings.Dialog, *bindings.FileStore) {
	app, err := bindings.LoadApp(appName)
	if err != nil {
		panic(err)
	}

	cmd := bindings.NewCommand()
	dialog := bindings.NewDialog(appName, appIcon)
	fs := bindings.NewFileStore(appName)

	return app, cmd, dialog, fs
}
