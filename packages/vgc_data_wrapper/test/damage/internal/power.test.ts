import { expect, test } from "bun:test";
import { createMove, Pokemon } from "../../../src";
import { getPower } from "../../../src/damage/power";
import { genTestMon } from "../utils";

test("get power without any modifiers", () => {
	const expected = 95;
	const testMon = genTestMon();
	const testMove = createMove({
		base: expected,
		type: "Normal",
		category: "Physical",
	});
	const power = getPower({
		attacker: testMon,
		defender: testMon,
		move: testMove,
		field: {},
	});
	expect(power.operator).toBe(95);
	expect(power.factors).toEqual({
		attacker: {},
		defender: {},
		move: {},
		field: {},
	});
});

test("get power with type enhancing item", () => {
	const expected = 95;
	const testMon = genTestMon({
		item: "Type Enhancing",
	});
	const testMove = createMove({
		base: expected,
		type: "Normal",
		category: "Physical",
	});
	const power = getPower({
		attacker: testMon,
		defender: testMon,
		move: testMove,
		field: {},
	});
	expect(power.operator).toBe(114);
	expect(power.factors?.attacker?.item).toBe(true);
});

test("terrain power modifiers only affect grounded Pokemon", () => {
	const groundedAttacker = genTestMon({ types: ["Electric"] });
	const flyingAttacker = genTestMon({ types: ["Electric", "Flying"] });
	const levitateAttacker = genTestMon({
		types: ["Electric"],
		ability: "Levitate",
	});
	const ironBallFlyingAttacker = genTestMon({
		types: ["Electric", "Flying"],
		item: "Iron Ball",
	});
	const teraFlyingAttacker = genTestMon({
		types: ["Electric"],
		specialForm: "Tera",
		teraType: "Flying",
	});
	const flyingTeraElectricAttacker = genTestMon({
		types: ["Electric", "Flying"],
		specialForm: "Tera",
		teraType: "Electric",
	});
	const defender = genTestMon();
	const move = createMove({
		base: 100,
		type: "Electric",
		category: "Special",
	});
	const field = { terrain: "Electric" as const };

	expect(
		getPower({ attacker: groundedAttacker, defender, move, field }).operator,
	).toBe(130);
	expect(
		getPower({ attacker: flyingAttacker, defender, move, field }).operator,
	).toBe(100);
	expect(
		getPower({ attacker: levitateAttacker, defender, move, field }).operator,
	).toBe(100);
	expect(
		getPower({ attacker: ironBallFlyingAttacker, defender, move, field })
			.operator,
	).toBe(130);
	expect(
		getPower({ attacker: teraFlyingAttacker, defender, move, field }).operator,
	).toBe(100);
	expect(
		getPower({ attacker: flyingTeraElectricAttacker, defender, move, field })
			.operator,
	).toBe(130);
});

test("Rising Voltage uses grounded defender checks", () => {
	const attacker = genTestMon();
	const groundedDefender = genTestMon();
	const flyingDefender = genTestMon({ types: ["Flying"] });
	const levitateDefender = genTestMon({ ability: "Levitate" });
	const ironBallFlyingDefender = genTestMon({
		types: ["Flying"],
		item: "Iron Ball",
	});
	const teraFlyingDefender = genTestMon({
		types: ["Normal"],
		specialForm: "Tera",
		teraType: "Flying",
	});
	const flyingTeraNormalDefender = genTestMon({
		types: ["Flying"],
		specialForm: "Tera",
		teraType: "Normal",
	});
	const move = createMove({
		id: 804,
		base: 70,
		type: "Electric",
		category: "Special",
	});
	const field = { terrain: "Electric" as const };

	expect(
		getPower({ attacker, defender: groundedDefender, move, field }).operator,
	).toBe(182);
	expect(
		getPower({ attacker, defender: flyingDefender, move, field }).operator,
	).toBe(91);
	expect(
		getPower({ attacker, defender: levitateDefender, move, field }).operator,
	).toBe(91);
	expect(
		getPower({ attacker, defender: ironBallFlyingDefender, move, field })
			.operator,
	).toBe(182);
	expect(
		getPower({ attacker, defender: teraFlyingDefender, move, field }).operator,
	).toBe(91);
	expect(
		getPower({ attacker, defender: flyingTeraNormalDefender, move, field })
			.operator,
	).toBe(182);
});

test("Misty Terrain Dragon reduction requires a grounded defender", () => {
	const attacker = genTestMon();
	const groundedDefender = genTestMon();
	const flyingDefender = genTestMon({ types: ["Flying"] });
	const levitateDefender = genTestMon({ ability: "Levitate" });
	const ironBallFlyingDefender = genTestMon({
		types: ["Flying"],
		item: "Iron Ball",
	});
	const move = createMove({
		base: 100,
		type: "Dragon",
		category: "Special",
	});
	const field = { terrain: "Misty" as const };

	expect(
		getPower({ attacker, defender: groundedDefender, move, field }).operator,
	).toBe(50);
	expect(
		getPower({ attacker, defender: flyingDefender, move, field }).operator,
	).toBe(100);
	expect(
		getPower({ attacker, defender: levitateDefender, move, field }).operator,
	).toBe(100);
	expect(
		getPower({ attacker, defender: ironBallFlyingDefender, move, field })
			.operator,
	).toBe(50);
});

test.each([
	{
		ruleset: "champions",
		status: "Poisoned",
		category: "Physical",
		power: 160,
	},
	{
		ruleset: "champions",
		status: "Badly Poisoned",
		category: "Physical",
		power: 160,
	},
	{ ruleset: "champions", status: "Healthy", category: "Physical", power: 80 },
	{ ruleset: "champions", status: "Burned", category: "Physical", power: 80 },
	{ ruleset: "champions", status: "Poisoned", category: "Special", power: 80 },
	{
		ruleset: "mainSeries",
		status: "Poisoned",
		category: "Physical",
		power: 120,
	},
	{
		ruleset: "mainSeries",
		status: "Badly Poisoned",
		category: "Physical",
		power: 120,
	},
	{ ruleset: undefined, status: "Poisoned", category: "Physical", power: 160 },
] as const)("Toxic Boost in $ruleset with $status and a $category move", ({
	ruleset,
	status,
	category,
	power,
}) => {
	const attacker = new Pokemon({
		ability: "Toxic Boost",
		statRuleset: ruleset,
		status,
	});
	const result = getPower({
		attacker,
		defender: new Pokemon(),
		move: createMove({ base: 80, category }),
		field: {},
	});
	expect(result.operator).toBe(power);
	expect(result.factors?.attacker?.ability).toBe(power > 80 ? true : undefined);
	expect(result.factors?.attacker?.status).toBe(power > 80 ? true : undefined);
});

test.each([
	["Healthy", 70],
	["Burned", 140],
	["Paralyzed", 140],
	["Poisoned", 140],
	["Badly Poisoned", 140],
	["Asleep", 70],
	["Frozen", 70],
] as const)("Facade power when %s", (status, power) => {
	const result = getPower({
		attacker: new Pokemon({ status }),
		defender: new Pokemon(),
		move: createMove({ id: 263, base: 70 }),
		field: {},
	});
	expect(result.operator).toBe(power);
	expect(result.factors?.attacker?.status).toBe(
		power === 140 ? true : undefined,
	);
});
