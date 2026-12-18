// Package arch enforces the dependency rules of ADR 0008 using only the
// standard library.
package arch

import (
	"go/parser"
	"go/token"
	"io/fs"
	"path/filepath"
	"strings"
	"testing"
)

const modulePath = "github.com/LordTejas/questforge/apps/api"

var features = []string{"auth", "quest", "run", "planner", "reminder", "progression", "analytics"}

// forbiddenInDomain are import prefixes domain code must not use.
var forbiddenInDomain = []string{"net/http", "database/sql", "github.com/jackc/pgx"}

func goFiles(t *testing.T, root string) []string {
	t.Helper()
	var files []string
	err := filepath.WalkDir(root, func(p string, d fs.DirEntry, err error) error {
		if err != nil {
			return err
		}
		if !d.IsDir() && strings.HasSuffix(p, ".go") {
			files = append(files, p)
		}
		return nil
	})
	if err != nil {
		t.Fatal(err)
	}
	return files
}

func imports(t *testing.T, file string) []string {
	t.Helper()
	f, err := parser.ParseFile(token.NewFileSet(), file, nil, parser.ImportsOnly)
	if err != nil {
		t.Fatal(err)
	}
	var out []string
	for _, im := range f.Imports {
		out = append(out, strings.Trim(im.Path.Value, `"`))
	}
	return out
}

func TestFeaturesDoNotImportEachOther(t *testing.T) {
	for _, feat := range features {
		root := filepath.Join("..", "..", "internal", feat)
		for _, file := range goFiles(t, root) {
			for _, imp := range imports(t, file) {
				for _, other := range features {
					if other == feat {
						continue
					}
					prefix := modulePath + "/internal/" + other
					if imp == prefix || strings.HasPrefix(imp, prefix+"/") {
						t.Errorf("%s imports %s: features talk through ports and events", file, imp)
					}
				}
			}
		}
	}
}

func TestDomainHasNoHTTPOrSQL(t *testing.T) {
	for _, feat := range features {
		root := filepath.Join("..", "..", "internal", feat, "domain")
		for _, file := range goFiles(t, root) {
			for _, imp := range imports(t, file) {
				for _, bad := range forbiddenInDomain {
					if strings.HasPrefix(imp, bad) {
						t.Errorf("%s imports %s: domain must not import HTTP or SQL", file, imp)
					}
				}
			}
		}
	}
}

func TestNoUtilsOrCommonPackages(t *testing.T) {
	root := filepath.Join("..", "..")
	err := filepath.WalkDir(root, func(p string, d fs.DirEntry, err error) error {
		if err != nil {
			return err
		}
		if d.IsDir() {
			switch d.Name() {
			case "utils", "common", "util":
				t.Errorf("%s: no packages named utils or common (ADR 0008)", p)
			}
		}
		return nil
	})
	if err != nil {
		t.Fatal(err)
	}
}
