package services

import (
	"encoding/json"
	"errors"
	"fmt"
	"os"
	"path/filepath"
	"sync"

	"github.com/wailsapp/wails/v3/pkg/application"
)

func updateStoreEvent(name string) string { return fmt.Sprintf("filestore:store:%s", name) }
func updateStoreKeyEvent(name, key string) string {
	return fmt.Sprintf("filestore:key:%s:%s", name, key)
}

type StoreUpdatedPayload struct {
	Content string `json:"content"`
	Origin  string `json:"origin"`
}

type KeyUpdatedPayload struct {
	Value  string `json:"value"`
	Origin string `json:"origin"`
}

type FileStoreService struct {
	app     *application.App
	locksMu sync.Mutex
	locks   map[string]*sync.RWMutex
}

func NewFileStoreService(app *application.App) *FileStoreService {
	return &FileStoreService{
		app:   app,
		locks: make(map[string]*sync.RWMutex),
	}
}

// Returns a per-store-name mutex, created lazily.
func (s *FileStoreService) lockFor(store string) *sync.RWMutex {
	s.locksMu.Lock()
	defer s.locksMu.Unlock()
	l, ok := s.locks[store]
	if !ok {
		l = &sync.RWMutex{}
		s.locks[store] = l
	}
	return l
}

func (s *FileStoreService) getFsPath(store string) (string, error) {
	configDir, err := os.UserConfigDir()
	if err != nil {
		return "", err
	}
	return filepath.Join(configDir, s.app.Config().Name, store+".json"), nil
}

func (s *FileStoreService) readFile(store string) (string, error) {
	fsPath, err := s.getFsPath(store)
	if err != nil {
		return "", err
	}
	buf, err := os.ReadFile(fsPath)
	if err != nil {
		return "", err
	}
	return string(buf), nil
}

func (s *FileStoreService) writeFile(store string, content string) error {
	fsPath, err := s.getFsPath(store)
	if err != nil {
		return err
	}
	if err := os.MkdirAll(filepath.Dir(fsPath), 0755); err != nil {
		return err
	}
	return os.WriteFile(fsPath, []byte(content), 0644)
}

func (s *FileStoreService) Create(store string, defaultContent string) error {
	lock := s.lockFor(store)
	lock.Lock()
	defer lock.Unlock()

	fsPath, err := s.getFsPath(store)
	if err != nil {
		return err
	}
	if _, err := os.Stat(fsPath); errors.Is(err, os.ErrNotExist) {
		return s.writeFile(store, defaultContent)
	} else if err != nil {
		return err
	}
	return nil
}

func (s *FileStoreService) Read(store string) (string, error) {
	lock := s.lockFor(store)
	lock.RLock()
	defer lock.RUnlock()
	return s.readFile(store)
}

// Rewrite the whole store and emit an event to update clients.
func (s *FileStoreService) Write(store string, value string, origin string) error {
	lock := s.lockFor(store)
	lock.Lock()
	defer lock.Unlock()

	if err := s.writeFile(store, value); err != nil {
		return err
	}
	s.app.Event.Emit(updateStoreEvent(store), StoreUpdatedPayload{Content: value, Origin: origin})
	return nil
}

// Read a single top-level key from a store without unmarshalling the rest of the document into Go structs.
func (s *FileStoreService) ReadKey(store string, key string) (string, error) {
	lock := s.lockFor(store)
	lock.RLock()
	defer lock.RUnlock()

	content, err := s.readFile(store)
	if err != nil {
		return "", err
	}

	var doc map[string]json.RawMessage
	if err := json.Unmarshal([]byte(content), &doc); err != nil {
		return "", fmt.Errorf("store %q is not a JSON object, can't read key %q: %w", store, key, err)
	}
	raw, ok := doc[key]
	if !ok {
		return "", fmt.Errorf("key %q not found in store %q", key, store)
	}
	return string(raw), nil
}

// Write a single top-level store key and emit an event to update clients.
func (s *FileStoreService) WriteKey(name string, key string, value string, origin string) error {
	if !json.Valid([]byte(value)) {
		return fmt.Errorf("value for key %q is not valid JSON", key)
	}

	lock := s.lockFor(name)
	lock.Lock()
	defer lock.Unlock()

	content, err := s.readFile(name)
	if err != nil {
		return err
	}

	var doc map[string]json.RawMessage
	if err := json.Unmarshal([]byte(content), &doc); err != nil {
		return fmt.Errorf("store %q is not a JSON object, can't patch key %q: %w", name, key, err)
	}
	doc[key] = json.RawMessage(value)

	patched, err := json.MarshalIndent(doc, "", "  ")
	if err != nil {
		return err
	}
	if err := s.writeFile(name, string(patched)); err != nil {
		return err
	}

	s.app.Event.Emit(updateStoreEvent(name), StoreUpdatedPayload{Content: string(patched), Origin: origin})
	s.app.Event.Emit(updateStoreKeyEvent(name, key), KeyUpdatedPayload{Value: value, Origin: origin})
	return nil
}
