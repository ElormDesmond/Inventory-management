package handlers

import (
	"database/sql"
	"fmt"
	"inventory-system/db/gen"
	"github.com/gofiber/fiber/v2"
	"github.com/google/uuid"
)

type Handler struct {
	queries *db.Queries
}

func NewHandler(queries *db.Queries) *Handler {
	return &Handler{queries: queries}
}

// Inventory Handlers
func (h *Handler) ListItems(c *fiber.Ctx) error {
	items, err := h.queries.ListItems(c.Context())
	if err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{"error": err.Error()})
	}
	return c.JSON(items)
}

func (h *Handler) CreateItem(c *fiber.Ctx) error {
	var body struct {
		Sku       string  `json:"sku"`
		Name      string  `json:"name"`
		Category  string  `json:"category"`
		Quantity  int32   `json:"quantity"`
		Price     float64 `json:"price"`
		Threshold int32   `json:"threshold"`
	}

	if err := c.BodyParser(&body); err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "Cannot parse body: " + err.Error()})
	}

	params := db.CreateItemParams{
		Sku:       body.Sku,
		Name:      body.Name,
		Category:  body.Category,
		Quantity:  body.Quantity,
		Price:     fmt.Sprintf("%.2f", body.Price),
		Threshold: body.Threshold,
	}

	item, err := h.queries.CreateItem(c.Context(), params)
	if err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{"error": err.Error()})
	}

	// Log the action
	h.queries.CreateLog(c.Context(), db.CreateLogParams{
		Action:  "CREATE_ITEM",
		ItemID:  uuid.NullUUID{UUID: item.ID, Valid: true},
		Details: sql.NullString{String: "New item created: " + item.Name, Valid: true},
	})

	return c.Status(fiber.StatusCreated).JSON(item)
}

func (h *Handler) GetItem(c *fiber.Ctx) error {
	id, err := uuid.Parse(c.Params("id"))
	if err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "Invalid ID format"})
	}

	item, err := h.queries.GetItem(c.Context(), id)
	if err != nil {
		return c.Status(fiber.StatusNotFound).JSON(fiber.Map{"error": "Item not found"})
	}

	return c.JSON(item)
}

func (h *Handler) UpdateItem(c *fiber.Ctx) error {
	id, err := uuid.Parse(c.Params("id"))
	if err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "Invalid ID format"})
	}

	var body struct {
		Sku       string  `json:"sku"`
		Name      string  `json:"name"`
		Category  string  `json:"category"`
		Quantity  int32   `json:"quantity"`
		Price     float64 `json:"price"`
		Threshold int32   `json:"threshold"`
	}

	if err := c.BodyParser(&body); err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "Cannot parse body: " + err.Error()})
	}

	params := db.UpdateItemParams{
		ID:        id,
		Sku:       body.Sku,
		Name:      body.Name,
		Category:  body.Category,
		Quantity:  body.Quantity,
		Price:     fmt.Sprintf("%.2f", body.Price),
		Threshold: body.Threshold,
	}

	item, err := h.queries.UpdateItem(c.Context(), params)
	if err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{"error": err.Error()})
	}

	// Log the action
	h.queries.CreateLog(c.Context(), db.CreateLogParams{
		Action:  "UPDATE_ITEM",
		ItemID:  uuid.NullUUID{UUID: item.ID, Valid: true},
		Details: sql.NullString{String: "Item updated: " + item.Name, Valid: true},
	})

	return c.JSON(item)
}

func (h *Handler) DeleteItem(c *fiber.Ctx) error {
	id, err := uuid.Parse(c.Params("id"))
	if err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "Invalid ID format"})
	}

	// Log before deleting
	h.queries.CreateLog(c.Context(), db.CreateLogParams{
		Action:  "DELETE_ITEM",
		ItemID:  uuid.NullUUID{UUID: id, Valid: true},
		Details: sql.NullString{String: "Item deleted with ID: " + id.String(), Valid: true},
	})

	err = h.queries.DeleteItem(c.Context(), id)
	if err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{"error": err.Error()})
	}

	return c.SendStatus(fiber.StatusNoContent)
}

// Analytics Handlers
func (h *Handler) GetAnalytics(c *fiber.Ctx) error {
	stats, err := h.queries.GetAnalytics(c.Context())
	if err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{"error": err.Error()})
	}
	return c.JSON(stats)
}

func (h *Handler) ListLogs(c *fiber.Ctx) error {
	limit := c.QueryInt("limit", 50)
	offset := c.QueryInt("offset", 0)

	logs, err := h.queries.ListLogs(c.Context(), db.ListLogsParams{
		Limit:  int32(limit),
		Offset: int32(offset),
	})
	if err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{"error": err.Error()})
	}
	return c.JSON(logs)
}

// Notebook Handlers
func (h *Handler) ListNotes(c *fiber.Ctx) error {
	notes, err := h.queries.ListNotes(c.Context())
	if err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{"error": err.Error()})
	}
	return c.JSON(notes)
}

func (h *Handler) CreateNote(c *fiber.Ctx) error {
	var body struct {
		Content string `json:"content"`
	}
	if err := c.BodyParser(&body); err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "Cannot parse body"})
	}

	note, err := h.queries.CreateNote(c.Context(), body.Content)
	if err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{"error": err.Error()})
	}

	return c.Status(fiber.StatusCreated).JSON(note)
}

func (h *Handler) UpdateNote(c *fiber.Ctx) error {
	id, err := uuid.Parse(c.Params("id"))
	if err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "Invalid ID format"})
	}

	var params db.UpdateNoteParams
	if err := c.BodyParser(&params); err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "Cannot parse body"})
	}
	params.ID = id

	note, err := h.queries.UpdateNote(c.Context(), params)
	if err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{"error": err.Error()})
	}

	return c.JSON(note)
}

func (h *Handler) DeleteNote(c *fiber.Ctx) error {
	id, err := uuid.Parse(c.Params("id"))
	if err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "Invalid ID format"})
	}

	err = h.queries.DeleteNote(c.Context(), id)
	if err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{"error": err.Error()})
	}

	return c.SendStatus(fiber.StatusNoContent)
}
