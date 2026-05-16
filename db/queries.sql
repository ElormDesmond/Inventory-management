-- name: GetItem :one
SELECT * FROM items
WHERE id = $1 LIMIT 1;

-- name: ListItems :many
SELECT * FROM items
ORDER BY name;

-- name: CreateItem :one
INSERT INTO items (
    sku, name, category, quantity, price, threshold
) VALUES (
    $1, $2, $3, $4, $5, $6
)
RETURNING *;

-- name: UpdateItem :one
UPDATE items
SET 
    sku = $2,
    name = $3,
    category = $4,
    quantity = $5,
    price = $6,
    threshold = $7,
    updated_at = CURRENT_TIMESTAMP
WHERE id = $1
RETURNING *;

-- name: DeleteItem :exec
DELETE FROM items
WHERE id = $1;

-- name: CreateLog :one
INSERT INTO logs (
    action, item_id, admin_user, details
) VALUES (
    $1, $2, $3, $4
)
RETURNING *;

-- name: ListLogs :many
SELECT * FROM logs
ORDER BY timestamp DESC
LIMIT $1 OFFSET $2;

-- name: GetAnalytics :one
SELECT 
    COUNT(*)::int AS total_items,
    COALESCE(SUM(quantity), 0)::int AS total_stock,
    COUNT(*) FILTER (WHERE quantity <= threshold)::int AS low_stock_alerts
FROM items;

-- name: CreateNote :one
INSERT INTO notes (
    content
) VALUES (
    $1
)
RETURNING *;

-- name: ListNotes :many
SELECT * FROM notes
ORDER BY created_at DESC;

-- name: UpdateNote :one
UPDATE notes
SET 
    content = $2,
    is_completed = $3,
    updated_at = CURRENT_TIMESTAMP
WHERE id = $1
RETURNING *;

-- name: DeleteNote :exec
DELETE FROM notes
WHERE id = $1;
