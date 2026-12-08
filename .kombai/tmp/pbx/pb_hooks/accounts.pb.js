// =====================================================================
// accounts.pb.js
// Runs on the server every time someone creates an account.
// It forces the "user" role, so nobody can register as an admin by
// sending a custom role from the browser.
//
// Restart the PocketBase server after changing this file (Windows does
// not reload hooks automatically).
// =====================================================================
onRecordCreateRequest((e) => {
  // The id of the "user" role record in the roles collection.
  // (accounts.role is a relation field that points to it.)
  // It is declared inside the handler because PocketBase runs every
  // handler in an isolated context: outer variables are not visible.
  const USER_ROLE_ID = "03k7zzjwon";

  // Superusers (you, in the Admin UI) may create accounts with any role.
  // Everyone else always gets the "user" role, whatever the browser sent.
  if (!e.hasSuperuserAuth()) {
    e.record.set("role", USER_ROLE_ID);
  }

  // Continue with the normal account creation
  e.next();
}, "accounts");