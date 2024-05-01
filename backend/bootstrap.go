package backend

func Bootstrap() (*App, *Command, *Dialog, *FileStore) {
	app, err := LoadApp()
	if err != nil {
		panic(err)
	}

	cmd := NewCommand()
	dialog := NewDialog()
	fs := NewFileStore()

	return app, cmd, dialog, fs
}
