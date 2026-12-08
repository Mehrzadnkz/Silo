/// <reference path="../pb_data/types.d.ts" />
migrate((app) => {
  const collection = app.findCollectionByNameOrId("pbc_4037304098")

  // update collection data
  unmarshal({
    "mfa": {
      "enabled": true
    },
    "otp": {
      "enabled": true
    },
    "passwordAuth": {
      "identityFields": [
        "email",
        "phone_number",
        "username"
      ]
    },
    "verificationTemplate": {
      "subject": "Verify your {APP_URL} email"
    }
  }, collection)

  return app.save(collection)
}, (app) => {
  const collection = app.findCollectionByNameOrId("pbc_4037304098")

  // update collection data
  unmarshal({
    "mfa": {
      "enabled": false
    },
    "otp": {
      "enabled": false
    },
    "passwordAuth": {
      "identityFields": [
        "email"
      ]
    },
    "verificationTemplate": {
      "subject": "Verify your {APP_NAME} email"
    }
  }, collection)

  return app.save(collection)
})
