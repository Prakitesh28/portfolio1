import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("../..", import.meta.url));

function readJson(relPath) {
  const fullPath = path.join(ROOT, relPath);
  const raw = fs.readFileSync(fullPath, "utf8");
  return JSON.parse(raw);
}

function assertValidSchemaObject(value, schema, pointer = "$") {
  if (schema.type) {
    const allowedTypes = Array.isArray(schema.type) ? schema.type : [schema.type];
    const actualType =
      value === null
        ? "null"
        : Array.isArray(value)
          ? "array"
          : typeof value;
    assert.ok(
      allowedTypes.includes(actualType),
      `${pointer}: expected type ${allowedTypes.join("|")}, got ${actualType}`
    );
  }

  if (value === null) return;

  if (schema.enum) {
    assert.ok(
      schema.enum.includes(value),
      `${pointer}: expected one of [${schema.enum.join(", ")}], got ${JSON.stringify(value)}`
    );
  }

  if (typeof value === "string") {
    if (typeof schema.minLength === "number") {
      assert.ok(
        value.length >= schema.minLength,
        `${pointer}: string length ${value.length} < minLength ${schema.minLength}`
      );
    }
    if (schema.format === "email") {
      assert.match(
        value,
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
        `${pointer}: invalid email format (${value})`
      );
    }
    if (schema.format === "uri") {
      assert.doesNotThrow(
        () => new URL(value),
        `${pointer}: invalid uri format (${value})`
      );
    }
  }

  if (Array.isArray(value)) {
    if (typeof schema.minItems === "number") {
      assert.ok(
        value.length >= schema.minItems,
        `${pointer}: array length ${value.length} < minItems ${schema.minItems}`
      );
    }
    if (schema.items) {
      value.forEach((item, index) =>
        assertValidSchemaObject(item, schema.items, `${pointer}[${index}]`)
      );
    }
  }

  if (typeof value === "object" && !Array.isArray(value)) {
    const props = schema.properties ?? {};
    if (Array.isArray(schema.required)) {
      for (const key of schema.required) {
        assert.ok(
          Object.prototype.hasOwnProperty.call(value, key),
          `${pointer}: missing required property "${key}"`
        );
      }
    }
    if (schema.additionalProperties === false) {
      for (const key of Object.keys(value)) {
        assert.ok(
          Object.prototype.hasOwnProperty.call(props, key),
          `${pointer}: unexpected additional property "${key}"`
        );
      }
    }
    for (const [key, propSchema] of Object.entries(props)) {
      if (Object.prototype.hasOwnProperty.call(value, key)) {
        assertValidSchemaObject(value[key], propSchema, `${pointer}.${key}`);
      }
    }
  }
}

test("public/me.png and public/cv.pdf exist and satisfy asset budgets", () => {
  const mePath = path.join(ROOT, "public", "me.png");
  assert.ok(fs.existsSync(mePath), "public/me.png must exist");
  const meStat = fs.statSync(mePath);
  assert.ok(meStat.isFile(), "public/me.png must be a file");
  assert.ok(meStat.size > 0, "public/me.png must be non-empty");
  assert.ok(
    meStat.size <= 150 * 1024,
    `public/me.png size (${meStat.size} bytes) must be <= ${150 * 1024} bytes`
  );

  const meBytes = fs.readFileSync(mePath);
  assert.deepEqual(
    Array.from(meBytes.subarray(0, 4)),
    [0x89, 0x50, 0x4e, 0x47],
    "public/me.png must start with valid PNG signature (\\x89PNG)"
  );

  const cvPath = path.join(ROOT, "public", "cv.pdf");
  assert.ok(fs.existsSync(cvPath), "public/cv.pdf must exist");
  const cvStat = fs.statSync(cvPath);
  assert.ok(cvStat.isFile(), "public/cv.pdf must be a file");
  assert.ok(cvStat.size > 0, "public/cv.pdf must be non-empty");

  const cvHeader = fs.readFileSync(cvPath).subarray(0, 5).toString("ascii");
  assert.equal(cvHeader, "%PDF-", "public/cv.pdf must start with %PDF-");

  for (const variant of ["me", "duotone"]) {
    for (const width of [640, 1080, 1600, 2400]) {
      for (const ext of ["avif", "webp", "png"]) {
        const p = path.join(ROOT, "public", "portrait", `${variant}-${width}.${ext}`);
        assert.ok(fs.existsSync(p), `Missing portrait export: public/portrait/${variant}-${width}.${ext}`);
        if (variant === "me" && width === 640) {
          assert.ok(
            fs.statSync(p).size <= 150 * 1024,
            `public/portrait/me-640.${ext} must be <= 150 KB`
          );
        }
      }
    }
  }
});

test("data/profile.json conforms to data/profile.schema.json and ground-truth integrity rules", () => {
  const profile = readJson("data/profile.json");
  const schema = readJson("data/profile.schema.json");
  const editorialRaw = fs.readFileSync(path.join(ROOT, "data/editorial.json"), "utf8");

  assertValidSchemaObject(profile, schema, "profile");

  assert.equal(profile.name, "Prakitesh Bakshi");
  assert.equal(profile.mastheadName, "PRAKITESH");
  assert.equal(profile.contact.email, "prakiteshbakshi28@gmail.com");
  assert.equal(profile.location.display, "Kolkata, West Bengal, India");
  assert.equal(profile.about.voiceQuote, "I BUILD BY DOING.");
  assert.ok(!("phone" in profile.contact), "profile.contact must not contain phone");
  assert.ok(!("showPhonePublicly" in profile.contact), "profile.contact must not contain showPhonePublicly");

  assert.equal(profile.about.interview.length, 2, "about.interview must have exactly 2 items");

  const fullProfileText = JSON.stringify(profile);
  const blockedOrg = new RegExp(["ne", "ev"].join(""), "i");
  const blockedDigits = new RegExp(["96", "416"].join("") + "|" + ["73", "708"].join(""));
  const blockedDraft = new RegExp("\\b" + ["to", "do"].join("") + "\\b", "i");
  assert.doesNotMatch(fullProfileText, blockedOrg, "profile.json must never mention excluded org");
  assert.doesNotMatch(fullProfileText, blockedDigits, "profile.json must never contain phone number");
  assert.doesNotMatch(fullProfileText, blockedDraft, "profile.json must not contain draft markers");

  assert.doesNotMatch(
    editorialRaw,
    /luv\s*2\s*learn/i,
    "editorial.json must not contain dropped project 'Luv 2 Learn'"
  );
  assert.doesNotMatch(
    editorialRaw,
    /academic\s+integrity/i,
    "editorial.json must not contain dropped project 'academic integrity'"
  );
});

test("data/github.snapshot.json and data/editorial.json satisfy repo selection, heatmap, and case-study integrity", () => {
  const snapshot = readJson("data/github.snapshot.json");
  const editorial = readJson("data/editorial.json");

  const forbiddenRepos = new Set([
    "motion-amp-",
    "algobuddy",
    "career-pilot",
    "moovit",
    "deepfakedetect",
    "dfd",
    "deepfake_detection1",
    "assignment-1",
    "fitness-",
    "prakitesh28",
  ]);

  assert.ok(Array.isArray(snapshot.featuredRepos), "featuredRepos must be an array");
  assert.equal(snapshot.featuredRepos.length, 6, "featuredRepos must contain exactly 6 repos");

  const seenNames = new Set();
  for (const repo of snapshot.featuredRepos) {
    assert.equal(typeof repo.name, "string");
    assert.ok(repo.name.length > 0);
    assert.ok(!seenNames.has(repo.name), `Duplicate featured repo: ${repo.name}`);
    seenNames.add(repo.name);

    assert.equal(
      repo.fullName,
      `Prakitesh28/${repo.name}`,
      `featured repo ${repo.name} must belong to Prakitesh28 (non-fork ownership)`
    );
    assert.ok(
      !forbiddenRepos.has(repo.name.toLowerCase()),
      `featuredRepos must not include fork/excluded repo "${repo.name}"`
    );
  }

  const apexRepo = snapshot.featuredRepos.find((r) => r.name === "APEX");
  assert.ok(apexRepo, "featuredRepos must include APEX");
  assert.strictEqual(apexRepo.homepage, null, "APEX snapshot homepage must be null");

  assert.ok(Array.isArray(editorial.projects), "editorial.projects must be an array");
  assert.equal(editorial.projects.length, 6, "editorial.projects must have 6 items");

  const apexEditorial = editorial.projects.find((p) => p.repoName === "APEX");
  assert.ok(apexEditorial, "editorial.projects must include APEX");
  assert.strictEqual(
    apexEditorial.liveUrl,
    null,
    "editorial.json APEX entry must have liveUrl: null (must not conflate Fitness- URL)"
  );
  assert.ok(
    !JSON.stringify(apexEditorial.liveUrl).includes("fitness-five-beige.vercel.app"),
    "APEX liveUrl must never reference Fitness- Vercel URL"
  );

  // Contributions heatmap integrity
  assert.ok(
    snapshot.contributions && Array.isArray(snapshot.contributions.days),
    "contributions.days must be an array"
  );
  assert.ok(
    snapshot.contributions.days.length >= 365,
    `contributions.days length (${snapshot.contributions.days.length}) must be >= 365`
  );
  assert.ok(
    typeof snapshot.contributions.totalLastYear === "number" &&
      snapshot.contributions.totalLastYear > 0,
    "contributions.totalLastYear must be > 0"
  );

  let dayCountSum = 0;
  for (const day of snapshot.contributions.days) {
    assert.match(day.date, /^\d{4}-\d{2}-\d{2}$/, `Invalid contribution date: ${day.date}`);
    assert.ok(
      Number.isInteger(day.count) && day.count >= 0,
      `Invalid contribution count on ${day.date}: ${day.count}`
    );
    assert.ok(
      Number.isInteger(day.level) && day.level >= 0 && day.level <= 4,
      `Invalid contribution level on ${day.date}: ${day.level}`
    );
    dayCountSum += day.count;
  }
  assert.equal(
    dayCountSum,
    snapshot.contributions.totalLastYear,
    `Sum of contribution day counts (${dayCountSum}) must equal totalLastYear (${snapshot.contributions.totalLastYear})`
  );

  assert.ok(
    Array.isArray(snapshot.topLanguages) && snapshot.topLanguages.length >= 3,
    "topLanguages must have at least 3 entries"
  );
  assert.ok(
    Array.isArray(snapshot.nowBuilding) && snapshot.nowBuilding.length === 3,
    "nowBuilding must have exactly 3 entries"
  );

  // Editorial projects must match the 6 featured repos and satisfy case-study fields
  const featuredRepoNames = new Set(snapshot.featuredRepos.map((r) => r.name));
  const editorialRepoNames = new Set();
  for (const project of editorial.projects) {
    assert.ok(
      featuredRepoNames.has(project.repoName),
      `editorial project "${project.repoName}" must match one of the 6 featuredRepos`
    );
    assert.ok(
      !editorialRepoNames.has(project.repoName),
      `Duplicate editorial repoName: ${project.repoName}`
    );
    editorialRepoNames.add(project.repoName);

    assert.equal(typeof project.problem, "string");
    assert.ok(project.problem.trim().length > 0, `${project.slug}: problem must be non-empty`);

    assert.ok(
      Array.isArray(project.whatIBuilt) && project.whatIBuilt.length > 0,
      `${project.slug}: whatIBuilt must be a non-empty array`
    );
    for (const bullet of project.whatIBuilt) {
      assert.equal(typeof bullet, "string");
      assert.ok(bullet.trim().length > 0, `${project.slug}: whatIBuilt items must be non-empty`);
    }

    assert.ok(
      Array.isArray(project.stack) && project.stack.length > 0,
      `${project.slug}: stack must be a non-empty array`
    );

    assert.equal(typeof project.whatILearned, "string");
    assert.ok(
      project.whatILearned.trim().length > 0,
      `${project.slug}: whatILearned must be non-empty`
    );

    assert.equal(typeof project.repoUrl, "string");
    assert.doesNotThrow(
      () => new URL(project.repoUrl),
      `${project.slug}: repoUrl must be a valid URL`
    );
    assert.equal(
      project.repoUrl,
      `https://github.com/Prakitesh28/${project.repoName}`,
      `${project.slug}: repoUrl must match Prakitesh28/${project.repoName}`
    );
  }
  assert.equal(editorialRepoNames.size, 6, "editorial.projects must cover all 6 featured repos");
});
