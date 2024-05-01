package backend

import (
	"errors"
	"os"
)

type FileStore struct{}

func NewFileStore() *FileStore {
	return &FileStore{}
}

func getFsPath(name string) (path string, err error) {
	configDir, err := os.UserConfigDir()
	if err != nil {
		return path, err
	}
	appConfigDir := configDir + "/wails-solid-starter/"
	path = appConfigDir + name + ".json"
	return path, err
}

func (fs *FileStore) Create(name string, defaultContent string) error {
	fsPath, err := getFsPath(name)
	if err != nil {
		return err
	}

	_, err = os.Stat(fsPath)
	if errors.Is(err, os.ErrNotExist) {
		configDir, _ := os.UserConfigDir()
		os.MkdirAll(configDir+"/wails-solid-starter/", 0755)
		err = os.WriteFile(fsPath, []byte(defaultContent), 0644)
	}

	return err
}

func (fs *FileStore) Read(name string) (string, error) {
	fsPath, err := getFsPath(name)
	if err != nil {
		return "", err
	}
	buf, err := os.ReadFile(fsPath)
	if err != nil {
		return "", err
	}
	return string(buf), nil
}

func (fs *FileStore) Write(name string, value string) error {
	fsPath, err := getFsPath(name)
	if err != nil {
		return err
	}
	return os.WriteFile(fsPath, []byte(value), 0644)
}
