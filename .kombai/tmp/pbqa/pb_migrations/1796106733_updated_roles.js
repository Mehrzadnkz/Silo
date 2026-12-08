/// <reference path="../pb_data/types.d.ts" />
migrate((app) => {
  const collection = app.findCollectionByNameOrId("pbc_1885662682")

  // update collection data
  unmarshal({
    "indexes": [
      "CREATE UNIQUE INDEX `idx_7k9b0l8jzw` ON `roles` (`name`)",
      "CREATE UNIQUE INDEX `idx_9omnp6i9be` ON `roles` (`rank`)"
    ]
  }, collection)

  return app.save(collection)
}, (app) => {
  const collection = app.findCollectionByNameOrId("pbc_1885662682")

  // update collection data
  unmarshal({
    "indexes": [
      "CREATE UNIQUE INDEX `idx_7k9b0l8jzw` ON `roles` (`name`)"
    ]
  }, collection)

  return app.save(collection)
})
