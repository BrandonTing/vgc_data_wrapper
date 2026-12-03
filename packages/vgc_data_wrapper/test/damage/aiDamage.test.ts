import { expect, test } from "bun:test";
import type { AiDamageCalcInput } from "../../src/aiDamage";
import {
	AiDamageCalcInputSchema,
	calculateAiDamage,
	normalizeAiDamageCalcInput,
	safeCalculateAiDamage,
} from "../../src/aiDamage";

const derivedManualInput: AiDamageCalcInput = {
	attacker: {
		statMode: "derived",
		types: ["Ghost", "Fairy"],
		baseStat: {
			hp: 55,
			attack: 55,
			defense: 55,
			specialAttack: 135,
			specialDefense: 135,
			speed: 135,
		},
		level: 50,
		effortValues: { hp: 4, specialAttack: 252, speed: 252 },
		individualValues: { attack: 0 },
		statRuleset: "mainSeries",
		specialForm: "Tera",
	},
	defender: {
		statMode: "manual",
		types: ["Ground", "Flying"],
		stats: {
			hp: 165,
			attack: 165,
			defense: 110,
			specialAttack: 112,
			specialDefense: 100,
			speed: 143,
		},
		statStage: { specialDefense: -1 },
	},
	move: {
		base: 95,
		type: "Fairy",
		category: "Special",
		target: "selectedTarget",
	},
	field: { isDouble: true },
};

test("schema accepts valid derived attacker + manual defender", () => {
	expect(() => AiDamageCalcInputSchema.parse(derivedManualInput)).not.toThrow();
});

test("schema accepts minimal mechanical-default input", () => {
	expect(() =>
		AiDamageCalcInputSchema.parse({
			attacker: {
				statMode: "derived",
				types: ["Normal"],
				baseStat: {
					hp: 100,
					attack: 100,
					defense: 100,
					specialAttack: 100,
					specialDefense: 100,
					speed: 100,
				},
			},
			defender: {
				statMode: "manual",
				types: ["Normal"],
				stats: {
					hp: 100,
					attack: 100,
					defense: 100,
					specialAttack: 100,
					specialDefense: 100,
					speed: 100,
				},
			},
			move: {
				base: 100,
				type: "Normal",
				category: "Special",
				target: "selectedTarget",
			},
		}),
	).not.toThrow();
});

test("strict unknown-key rejection", () => {
	expect(() =>
		AiDamageCalcInputSchema.parse({ ...derivedManualInput, x: 1 }),
	).toThrow();
});

test("shorthand keys rejected", () => {
	expect(() =>
		AiDamageCalcInputSchema.parse({
			...derivedManualInput,
			defender: { ...derivedManualInput.defender, stats: { hp: 1, atk: 2 } },
		}),
	).toThrow();
});

test("isChampion and calcContext rejected", () => {
	expect(() =>
		AiDamageCalcInputSchema.parse({ ...derivedManualInput, isChampion: true }),
	).toThrow();
	expect(() =>
		AiDamageCalcInputSchema.parse({ ...derivedManualInput, calcContext: {} }),
	).toThrow();
});

test("manual mode uses stats as authoritative", () => {
	const r1 = calculateAiDamage({
		...derivedManualInput,
		defender: {
			...derivedManualInput.defender,
			baseStat: {
				hp: 1,
				attack: 1,
				defense: 1,
				specialAttack: 1,
				specialDefense: 1,
				speed: 1,
			},
			effortValues: { hp: 0 },
		},
	});
	const r2 = calculateAiDamage(derivedManualInput);
	expect(r1.rolls).toEqual(r2.rolls);
});

test("default materialization works", () => {
	const normalized = normalizeAiDamageCalcInput({
		attacker: {
			statMode: "derived",
			types: ["Normal"],
			baseStat: {
				hp: 100,
				attack: 100,
				defense: 100,
				specialAttack: 100,
				specialDefense: 100,
				speed: 100,
			},
		},
		defender: {
			statMode: "manual",
			types: ["Normal"],
			stats: {
				hp: 100,
				attack: 100,
				defense: 100,
				specialAttack: 100,
				specialDefense: 100,
				speed: 100,
			},
		},
		move: {
			base: 100,
			type: "Normal",
			category: "Special",
			target: "selectedTarget",
		},
	});
	expect(normalized.attacker.level).toBe(50);
	expect(normalized.attacker.status).toBe("Healthy");
	expect(normalized.attacker.effortValues.hp).toBe(0);
	expect(normalized.attacker.individualValues.hp).toBe(31);
	expect(normalized.field.isDouble).toBe(true);
});

test("output compatible with DamageResult and safe wrapper", () => {
	const result = safeCalculateAiDamage(derivedManualInput);
	expect(Array.isArray(result.rolls)).toBe(true);
	expect(typeof result.koChance).toBe("number");
	expect(result.factors.attacker).toBeObject();
});

test("invalid EV totals rejected based on statRuleset", () => {
	expect(() =>
		AiDamageCalcInputSchema.parse({
			...derivedManualInput,
			attacker: {
				...derivedManualInput.attacker,
				effortValues: { hp: 252, attack: 252, defense: 252 },
				statRuleset: "mainSeries",
			},
		}),
	).toThrow();
	expect(() =>
		AiDamageCalcInputSchema.parse({
			...derivedManualInput,
			attacker: {
				...derivedManualInput.attacker,
				effortValues: { hp: 33 },
				statRuleset: "champions",
			},
		}),
	).toThrow();
});

test("AI damage normalizes Dragon's Maw and forwards remaining HP to Dragon Energy", () => {
	const input: AiDamageCalcInput = {
		...derivedManualInput,
		attacker: {
			statMode: "manual",
			types: ["Dragon"],
			stats: {
				hp: 200,
				attack: 150,
				defense: 100,
				specialAttack: 150,
				specialDefense: 100,
				speed: 100,
			},
			ability: "Dragon’s Maw",
			takenDamage: 100,
		},
		defender: { ...derivedManualInput.defender, statStage: undefined },
		move: {
			moveId: 820,
			base: 150,
			type: "Dragon",
			category: "Special",
			target: "allAdjacentFoes",
		},
	};
	expect(normalizeAiDamageCalcInput(input).attacker.ability).toBe(
		"Dragon's Maw",
	);
	const result = safeCalculateAiDamage(input);
	expect(result.rolls.map((roll) => roll.number)).toEqual([
		72, 73, 73, 75, 75, 76, 76, 78, 79, 79, 81, 81, 82, 82, 84, 85,
	]);
	expect(result.factors.attacker.ability).toBe(true);
	expect(result.factors.field.isDouble).toBe(true);
});

test("AI damage schema accepts catalog abilities and reports invalid names by battler", () => {
	const input = {
		...derivedManualInput,
		attacker: { ...derivedManualInput.attacker, ability: "supremeoverlord2" },
		defender: { ...derivedManualInput.defender, ability: "intimidate" },
	};
	const parsed = AiDamageCalcInputSchema.parse(input);
	expect(normalizeAiDamageCalcInput(parsed).attacker.ability).toBe(
		"Supreme Overlord 2",
	);
	expect<string | undefined>(
		normalizeAiDamageCalcInput(parsed).defender.ability,
	).toBe("Intimidate");

	const invalid = AiDamageCalcInputSchema.safeParse({
		...input,
		defender: { ...input.defender, ability: "Dragons Jaw" },
	});
	expect(invalid.success).toBe(false);
	if (!invalid.success) {
		expect(invalid.error.issues).toContainEqual(
			expect.objectContaining({
				message: "Unknown ability",
				path: ["defender", "ability"],
			}),
		);
	}
});
