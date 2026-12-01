import { describe, it, expect } from "vitest";
import { categories, registrationSchema } from "@/lib/forum";
const input = {
  name: "Test reader",
  email: "reader@example.org",
  country: "India",
  interests: [],
  message: "",
  mailing_list: false,
  website: "",
};
describe("Forum registration rules", () => {
  it("collects name, email and country with optional interests", () => {
    expect(registrationSchema.parse(input)).toMatchObject({
      name: "Test reader",
      email: "reader@example.org",
      country: "India",
      interests: [],
    });
  });
  it("never accepts caste information", () => {
    expect(registrationSchema.safeParse({ ...input, caste: "test" }).success).toBe(false);
  });
  it("never accepts denominational affiliation", () => {
    expect(registrationSchema.safeParse({ ...input, denomination: "test" }).success).toBe(false);
  });
  it("does not subscribe visitors without consent", () => {
    expect(registrationSchema.parse(input).mailing_list).toBe(false);
  });
  it("organizes the eight requested apologetics categories", () => {
    expect(categories.map((item) => item.title)).toEqual([
      "Christianity and Hinduism",
      "Christianity and Islam",
      "Christianity and Atheism",
      "Reliability of Scripture",
      "Historical Jesus and Resurrection",
      "Philosophy and Christian Faith",
      "Early Church and Christian History",
      "Contemporary Challenges to Christianity",
    ]);
  });
});
