// =====================================================================
// persons.service.ts
// CRUD for the "person" collection: the civil identity record that is
// linked to exactly one account.
//
// Field names follow the existing schema, including the historic typo
// "notinal_id" (national id). They are kept as-is so no migration is
// needed and the PocketBase admin dashboard keeps working.
// =====================================================================
import { pb } from "@/auth/lib/pocketbase";

// Allowed values of the three select fields.
export const PERSON_GENDERS = ["male", "female"] as const;
export const PERSON_RELIGIONS = [
  "islam",
  "christianity",
  "judaism",
  "zoroastrianism",
  "bahai",
  "other",
] as const;
export const PERSON_BLOOD_TYPES = [
  "A+",
  "A-",
  "B+",
  "B-",
  "AB+",
  "AB-",
  "O+",
  "O-",
  "unknown",
] as const;

export type PersonGender = (typeof PERSON_GENDERS)[number];
export type PersonReligion = (typeof PERSON_RELIGIONS)[number];
export type PersonBloodType = (typeof PERSON_BLOOD_TYPES)[number];

export interface Person {
  id: string;
  account?: string;
  first_name?: string;
  last_name?: string;
  age?: number;
  birthday?: string;
  notinal_id?: number;
  father_name?: string;
  mother_name?: string;
  gender?: PersonGender | "";
  nationality?: string;
  religion?: PersonReligion | "";
  blood_type?: PersonBloodType | "";
  created: string;
  updated: string;
  expand?: {
    account?: {
      id: string;
      username?: string;
      first_name?: string;
      last_name?: string;
      email?: string;
      phone_number?: string;
    };
  };
}

/** The writable subset of a person record. */
export type PersonInput = Partial<
  Pick<
    Person,
    | "account"
    | "first_name"
    | "last_name"
    | "age"
    | "birthday"
    | "notinal_id"
    | "father_name"
    | "mother_name"
    | "gender"
    | "nationality"
    | "religion"
    | "blood_type"
  >
>;

// Quotes and backslashes must be escaped before they go into a filter.
function escapeFilterValue(value: string): string {
  return value.replace(/\\/g, "\\\\").replace(/"/g, '\\"');
}

/** All person records, newest first, with the linked account expanded. */
export async function listPersons(): Promise<Person[]> {
  return pb.collection("person").getFullList<Person>({
    sort: "-created",
    expand: "account",
  });
}

/** One person record. */
export async function getPerson(personId: string): Promise<Person> {
  return pb.collection("person").getOne<Person>(personId, {
    expand: "account",
  });
}

/** The person record that belongs to an account, if one exists. */
export async function getPersonByAccount(
  accountId: string,
): Promise<Person | null> {
  if (!accountId) return null;

  const items = await pb.collection("person").getList<Person>(1, 1, {
    filter: `account = "${escapeFilterValue(accountId)}"`,
  });

  return items.items[0] ?? null;
}

/** Create a person record. */
export async function createPerson(input: PersonInput): Promise<Person> {
  return pb.collection("person").create<Person>(input);
}

/** Update a person record. */
export async function updatePerson(
  personId: string,
  input: PersonInput,
): Promise<Person> {
  return pb.collection("person").update<Person>(personId, input);
}

/** Delete a person record. */
export async function deletePerson(personId: string): Promise<void> {
  await pb.collection("person").delete(personId);
}

/** Display name of a person record. */
export function getPersonName(person: Person | null | undefined): string {
  if (!person) return "—";
  const full = `${person.first_name ?? ""} ${person.last_name ?? ""}`.trim();
  return full || person.id;
}
