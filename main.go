package main

import (
	"database/sql"
	"fmt"
	"log"
	"os"

	"inventory-system/db/gen"
	"inventory-system/handlers"

	"github.com/gofiber/fiber/v2"
	"github.com/gofiber/fiber/v2/middleware/cors"
	"github.com/gofiber/fiber/v2/middleware/logger"
	_ "github.com/lib/pq"
)

func main() {
	// Database connection
	dbUser := os.Getenv("DB_USER")
	if dbUser == "" {
		dbUser = "admin"
	}
	dbPass := os.Getenv("DB_PASSWORD")
	if dbPass == "" {
		dbPass = "inventory_password"
	}
	dbName := os.Getenv("DB_NAME")
	if dbName == "" {
		dbName = "inventory_db"
	}
	dbPort := os.Getenv("DB_PORT")
	if dbPort == "" {
		dbPort = "5433"
	}

	connStr := fmt.Sprintf("host=localhost port=%s user=%s password=%s dbname=%s sslmode=disable",
		dbPort, dbUser, dbPass, dbName)

	dbConn, err := sql.Open("postgres", connStr)
	if err != nil {
		log.Fatal(err)
	}
	defer dbConn.Close()

	if err := dbConn.Ping(); err != nil {
		log.Fatalf("Cannot connect to database: %v", err)
	}

	fmt.Println("Successfully connected to database")

	queries := db.New(dbConn)
	h := handlers.NewHandler(queries)

	app := fiber.New(fiber.Config{
		AppName: "Robust Inventory API v1",
	})

	// Middleware
	app.Use(logger.New())
	app.Use(cors.New())

	// Routes
	api := app.Group("/api/v1")

	// Inventory
	inventory := api.Group("/inventory")
	inventory.Get("/", h.ListItems)
	inventory.Post("/", h.CreateItem)
	inventory.Get("/:id", h.GetItem)
	inventory.Put("/:id", h.UpdateItem)
	inventory.Delete("/:id", h.DeleteItem)

	// Analytics & Logs
	api.Get("/analytics", h.GetAnalytics)
	api.Get("/logs", h.ListLogs)

	// Admin Notebook
	notes := api.Group("/notes")
	notes.Get("/", h.ListNotes)
	notes.Post("/", h.CreateNote)
	notes.Put("/:id", h.UpdateNote)
	notes.Delete("/:id", h.DeleteNote)

	log.Fatal(app.Listen(":9999"))
}
