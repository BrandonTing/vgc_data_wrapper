import { expect, test } from "bun:test";
import { Battle, createMove, Pokemon } from "../../src";
import { getBasePower } from "../../src/damage/basePower";
import { getPower } from "../../src/damage/power";
import { genTestMon, getDamangeNumberFromResult } from "./utils";

test("Supreme Overlord", () => {
	const kingGambit = genTestMon({
		types: ["Dark", "Steel"],
		baseStat: {
			attack: 135,
		},
		ability: "Supreme Overlord 1",
	});
	const amoonguss = genTestMon({
		types: ["Grass", "Poison"],
		baseStat: {
			hp: 114,
			defense: 70,
		},
	});
	const move = createMove({
		base: 80,
		type: "Steel",
	});
	const battle = new Battle({
		attacker: kingGambit,
		defender: amoonguss,
		move,
	});
	const damage = battle.getDamage();
	const actual = getDamangeNumberFromResult(damage);
	const expected = [
		85, 87, 88, 88, 90, 91, 91, 93, 94, 94, 96, 97, 97, 99, 100, 102,
	];
	expect(actual).toEqual(expected);
	expect(damage.factors.attacker.ability).toEqual(true);
	kingGambit.ability = "Supreme Overlord 2";
	const down2Actual = getDamangeNumberFromResult(battle.getDamage());
	const down2Expected = [
		93, 94, 96, 97, 97, 99, 100, 102, 102, 103, 105, 106, 106, 108, 109, 111,
	];
	expect(down2Actual).toEqual(down2Expected);
	kingGambit.ability = "Supreme Overlord 3";
	const down3Actual = getDamangeNumberFromResult(battle.getDamage());
	const down3Expected = [
		102, 102, 103, 105, 106, 108, 108, 109, 111, 112, 114, 114, 115, 117, 118,
		120,
	];
	expect(down3Actual).toEqual(down3Expected);
});

test("Liquid Voice", () => {
	const primirina = genTestMon({
		types: ["Water", "Fairy"],
		baseStat: {
			specialAttack: 126,
		},
		ability: "Liquid Voice",
	});
	const incineroar = genTestMon({
		types: ["Fire", "Dark"],
		baseStat: {
			hp: 95,
			specialDefense: 90,
		},
	});
	const move = createMove({
		base: 90,
		type: "Normal",
		category: "Special",
		flags: {
			isSound: true,
		},
		target: "allAdjacentFoes",
	});
	const battle = new Battle({
		attacker: primirina,
		defender: incineroar,
		move,
	});
	const damage = battle.getDamage();
	const actual = getDamangeNumberFromResult(damage);
	const expected = [
		102, 102, 102, 104, 104, 108, 108, 108, 110, 110, 114, 114, 114, 116, 116,
		120,
	];
	expect(actual).toEqual(expected);
	expect(damage.factors.attacker.ability).toEqual(true);
});

test("Pixilate", () => {
	const sylveon = genTestMon({
		types: ["Fairy"],
		baseStat: { specialAttack: 110 },
		ability: "Pixilate",
	});
	const dragonite = genTestMon({
		types: ["Dragon", "Flying"],
		baseStat: { hp: 91, specialDefense: 100 },
	});
	const move = createMove({
		base: 90,
		type: "Normal",
		category: "Special",
		target: "allAdjacentFoes",
	});
	const battle = new Battle({ attacker: sylveon, defender: dragonite, move });
	const damage = battle.getDamage();
	const actual = getDamangeNumberFromResult(damage);
	const expected = [
		102, 102, 102, 104, 104, 108, 108, 108, 110, 110, 114, 114, 114, 116, 116,
		120,
	];
	expect(actual).toEqual(expected);
	expect(damage.factors.attacker.ability).toEqual(true);
	const nonNormalMove = createMove({
		base: 90,
		type: "Dark",
		category: "Special",
		target: "allAdjacentFoes",
	});
	battle.move = nonNormalMove;
	const nonNormalDamage = battle.getDamage();
	const nonNormalActual = getDamangeNumberFromResult(nonNormalDamage);
	const nonNormalExpected = [
		28, 28, 28, 29, 29, 29, 30, 30, 30, 31, 31, 31, 32, 32, 32, 33,
	];
	expect(nonNormalActual).toEqual(nonNormalExpected);
	expect(nonNormalDamage.factors.attacker.ability).toBeUndefined();
});

test("Pixilate Normal move uses converted Fairy type for STAB", () => {
	const defender = genTestMon({
		types: ["Dragon", "Flying"],
		baseStat: { hp: 91, specialDefense: 100 },
	});
	const move = createMove({
		base: 90,
		type: "Normal",
		category: "Special",
		target: "allAdjacentFoes",
	});
	const normalTypeAttacker = genTestMon({
		types: ["Normal"],
		baseStat: { specialAttack: 110 },
		ability: "Pixilate",
	});
	const fairyTypeAttacker = genTestMon({
		types: ["Fairy"],
		baseStat: { specialAttack: 110 },
		ability: "Pixilate",
	});

	const normalTypeDamage = new Battle({
		attacker: normalTypeAttacker,
		defender,
		move,
	}).getDamage();
	const fairyTypeDamage = new Battle({
		attacker: fairyTypeAttacker,
		defender,
		move,
	}).getDamage();

	expect(getDamangeNumberFromResult(normalTypeDamage)).toEqual([
		68, 68, 68, 70, 70, 72, 72, 72, 74, 74, 76, 76, 76, 78, 78, 80,
	]);
	expect(getDamangeNumberFromResult(fairyTypeDamage)).toEqual([
		102, 102, 102, 104, 104, 108, 108, 108, 110, 110, 114, 114, 114, 116, 116,
		120,
	]);
	expect(normalTypeDamage.factors.attacker.ability).toEqual(true);
	expect(fairyTypeDamage.factors.attacker.ability).toEqual(true);
});

test("Refrigerate", () => {
	const megaGlalie = genTestMon({
		types: ["Ice"],
		baseStat: { attack: 120 },
		ability: "Refrigerate",
	});
	const kommoo = genTestMon({
		types: ["Dragon", "Fighting"],
		baseStat: { hp: 75, defense: 125 },
	});
	const move = createMove({ base: 85, type: "Normal", category: "Physical" });
	const battle = new Battle({ attacker: megaGlalie, defender: kommoo, move });
	const damage = battle.getDamage();
	const actual = getDamangeNumberFromResult(damage);
	const expected = [
		114, 114, 116, 116, 120, 120, 120, 122, 122, 126, 126, 128, 128, 132, 132,
		134,
	];
	expect(actual).toEqual(expected);
	expect(damage.factors.attacker.ability).toEqual(true);
});

test("Aerilate", () => {
	const megaPinsir = genTestMon({
		types: ["Bug", "Flying"],
		baseStat: { attack: 155 },
		ability: "Aerilate",
	});
	const conkeldurr = genTestMon({
		types: ["Fighting"],
		baseStat: { hp: 105, defense: 95 },
	});
	const move = createMove({ base: 85, type: "Normal", category: "Physical" });
	const battle = new Battle({
		attacker: megaPinsir,
		defender: conkeldurr,
		move,
	});
	const damage = battle.getDamage();
	const actual = getDamangeNumberFromResult(damage);
	const expected = [
		176, 180, 180, 182, 186, 188, 188, 192, 194, 194, 198, 200, 200, 204, 206,
		210,
	];
	expect(actual).toEqual(expected);
	expect(damage.factors.attacker.ability).toEqual(true);
});

test("Galvanize", () => {
	const megaAmpharos = genTestMon({
		types: ["Electric", "Dragon"],
		baseStat: { specialAttack: 165 },
		ability: "Galvanize",
	});
	const milotic = genTestMon({
		types: ["Water"],
		baseStat: { hp: 95, specialDefense: 125 },
	});
	const move = createMove({
		base: 90,
		type: "Normal",
		category: "Special",
		target: "allAdjacentFoes",
	});
	const battle = new Battle({
		attacker: megaAmpharos,
		defender: milotic,
		move,
	});
	const damage = battle.getDamage();
	const actual = getDamangeNumberFromResult(damage);
	const expected = [
		116, 116, 120, 120, 120, 122, 122, 126, 126, 128, 128, 132, 132, 134, 134,
		138,
	];
	expect(actual).toEqual(expected);
	expect(damage.factors.attacker.ability).toEqual(true);
});

test("Dragonize", () => {
	const attacker = genTestMon({
		types: ["Water"],
		ability: "Dragonize",
	});
	const defender = genTestMon({
		types: ["Dragon"],
	});
	const move = createMove({ base: 80, type: "Normal" });
	const battle = new Battle({ attacker, defender, move });
	const damage = battle.getDamage();
	const actual = getDamangeNumberFromResult(damage);
	const expected = [
		74, 74, 76, 76, 78, 78, 80, 80, 80, 82, 82, 84, 84, 86, 86, 88,
	];
	expect(actual).toEqual(expected);
	expect(damage.factors.attacker.ability).toEqual(true);
});

test("Pixilate Normal move triggers Filter when the effective Fairy type is super effective", () => {
	const attacker = genTestMon({
		types: ["Fairy"],
		baseStat: { specialAttack: 110 },
		ability: "Pixilate",
	});
	const defender = genTestMon({
		types: ["Dragon", "Flying"],
		baseStat: { hp: 91, specialDefense: 100 },
		ability: "Filter",
	});
	const nonFilterDefender = genTestMon({
		types: ["Dragon", "Flying"],
		baseStat: { hp: 91, specialDefense: 100 },
	});
	const move = createMove({
		base: 90,
		type: "Normal",
		category: "Special",
		target: "allAdjacentFoes",
	});
	const nonFilterDamage = new Battle({
		attacker,
		defender: nonFilterDefender,
		move,
	}).getDamage();
	const filterDamage = new Battle({ attacker, defender, move }).getDamage();

	expect(getDamangeNumberFromResult(nonFilterDamage)).toEqual([
		102, 102, 102, 104, 104, 108, 108, 108, 110, 110, 114, 114, 114, 116, 116,
		120,
	]);
	expect(getDamangeNumberFromResult(filterDamage)).toEqual([
		76, 76, 76, 78, 78, 81, 81, 81, 82, 82, 85, 85, 85, 87, 87, 90,
	]);
	expect(nonFilterDamage.factors.attacker.ability).toEqual(true);
	expect(nonFilterDamage.factors.defender.ability).toBeUndefined();
	expect(filterDamage.factors.attacker.ability).toEqual(true);
	expect(filterDamage.factors.defender.ability).toEqual(true);
});

test("Adaptability", () => {
	const attacker = genTestMon({
		types: ["Poison"],
		ability: "Adaptability",
		baseStat: {
			specialAttack: 150,
		},
	});
	const defender = genTestMon({
		types: ["Fire"],
		baseStat: {
			specialDefense: 90,
		},
	});
	const move = createMove({ base: 90, type: "Poison", category: "Special" });
	const battle = new Battle({ attacker, defender, move });
	const damage = battle.getDamage();
	const actual = getDamangeNumberFromResult(damage);
	const expected = [
		106, 108, 108, 110, 112, 112, 114, 114, 116, 118, 118, 120, 122, 122, 124,
		126,
	];
	expect(actual).toEqual(expected);
	expect(damage.factors.attacker.ability).toEqual(true);
});

test("Mega Sol: Fire move in Rain is treated as Sun (1.5x, not 0.5x)", () => {
	const attacker = genTestMon({ ability: "Mega Sol" });
	const defender = genTestMon();
	const move = createMove({ type: "Fire", base: 80 });
	const battle = new Battle({
		attacker,
		defender,
		move,
		field: { weather: "Rain" },
	});
	const damage = battle.getDamage();
	expect(damage.factors.attacker.weather).toBe(true);
	expect(damage.factors.defender.weather).toBeUndefined();
	expect(getDamangeNumberFromResult(damage)).toEqual([
		46, 47, 47, 48, 48, 49, 50, 50, 51, 51, 52, 52, 53, 53, 54, 55,
	]);
});

test("Mega Sol: Water move in Rain is treated as Sun (0.5x, not 1.5x)", () => {
	const attacker = genTestMon({ ability: "Mega Sol" });
	const defender = genTestMon();
	const move = createMove({ type: "Water", base: 80 });
	const battle = new Battle({
		attacker,
		defender,
		move,
		field: { weather: "Rain" },
	});
	const damage = battle.getDamage();
	expect(damage.factors.defender.weather).toBe(true);
	// base=37, *0.5=18, rolls 85%–100%
	expect(getDamangeNumberFromResult(damage)).toEqual([
		15, 15, 15, 15, 16, 16, 16, 16, 16, 16, 17, 17, 17, 17, 17, 18,
	]);
});

test("Mega Sol: Weather Ball in Rain becomes Fire-type (not Water-type)", () => {
	// Fire-type defender: Fire vs Fire = 0.5x, Water vs Fire = 2x
	// This makes the type difference visible in the damage output.
	const attacker = genTestMon({ ability: "Mega Sol" });
	const defender = genTestMon({ types: ["Fire"] });
	const weatherBall = createMove({
		id: 311,
		base: 50,
		type: "Normal",
		category: "Special",
	});
	const battle = new Battle({
		attacker,
		defender,
		move: weatherBall,
		field: { weather: "Rain" },
	});
	const damage = battle.getDamage();
	// bp doubles to 100 (Rain weather exists), Fire-in-Sun 1.5x → pre-type base 69
	// Fire vs Fire = 0.5x → final rolls
	expect(getDamangeNumberFromResult(damage)).toEqual([
		29, 29, 30, 30, 30, 31, 31, 31, 32, 32, 32, 33, 33, 33, 34, 34,
	]);
});

test("Mega Sol: Solar Beam in Rain has full power (no 0.5x penalty)", () => {
	const attacker = genTestMon({ ability: "Mega Sol" });
	const defender = genTestMon();
	const solarBeam = createMove({ id: 76, base: 120, type: "Grass" });
	const battle = new Battle({
		attacker,
		defender,
		move: solarBeam,
		field: { weather: "Rain" },
	});
	const damage = battle.getDamage();
	// Full 120bp: base=54, rolls 85%–100%
	expect(getDamangeNumberFromResult(damage)).toEqual([
		45, 46, 46, 47, 48, 48, 49, 49, 50, 50, 51, 51, 52, 52, 53, 54,
	]);
});

test("Solar Beam in Rain WITHOUT Mega Sol still gets 0.5x penalty", () => {
	const attacker = genTestMon();
	const defender = genTestMon();
	const solarBeam = createMove({ id: 76, base: 120, type: "Grass" });
	const battle = new Battle({
		attacker,
		defender,
		move: solarBeam,
		field: { weather: "Rain" },
	});
	const damage = battle.getDamage();
	// Effective 60bp: base=28, rolls 85%–100%
	expect(getDamangeNumberFromResult(damage)).toEqual([
		23, 24, 24, 24, 24, 25, 25, 25, 26, 26, 26, 26, 27, 27, 27, 28,
	]);
});

test("Sand still boosts Rock special defense without Mega Sol", () => {
	const attacker = genTestMon();
	const defender = genTestMon({ types: ["Rock"] });
	const move = createMove({ type: "Electric", base: 80, category: "Special" });
	const battle = new Battle({
		attacker,
		defender,
		move,
		field: { weather: "Sand" },
	});
	const damage = battle.getDamage();
	// Rock SpDef 1.5x in Sand: base=25, rolls 85%–100%
	expect(getDamangeNumberFromResult(damage)).toEqual([
		21, 21, 21, 22, 22, 22, 22, 23, 23, 23, 23, 24, 24, 24, 24, 25,
	]);
});

test("Mega Sol: Rock-type defender does NOT get Sand special defense boost", () => {
	const attacker = genTestMon({ ability: "Mega Sol" });
	const defender = genTestMon({ types: ["Rock"] });
	const move = createMove({ type: "Electric", base: 80, category: "Special" });
	const battle = new Battle({
		attacker,
		defender,
		move,
		field: { weather: "Sand" },
	});
	const damage = battle.getDamage();
	// No defense boost (Mega Sol treats weather as Sun): base=37, rolls 85%–100%
	expect(getDamangeNumberFromResult(damage)).toEqual([
		31, 31, 32, 32, 32, 33, 33, 34, 34, 34, 35, 35, 35, 36, 36, 37,
	]);
});

test("Snow still boosts Ice physical defense without Mega Sol", () => {
	const attacker = genTestMon();
	const defender = genTestMon({ types: ["Ice"] });
	const move = createMove({ type: "Electric", base: 80, category: "Physical" });
	const battle = new Battle({
		attacker,
		defender,
		move,
		field: { weather: "Snow" },
	});
	const damage = battle.getDamage();
	// Ice PhyDef 1.5x in Snow: base=25, rolls 85%–100%
	expect(getDamangeNumberFromResult(damage)).toEqual([
		21, 21, 21, 22, 22, 22, 22, 23, 23, 23, 23, 24, 24, 24, 24, 25,
	]);
});

test("Mega Sol: Ice-type defender does NOT get Snow physical defense boost", () => {
	const attacker = genTestMon({ ability: "Mega Sol" });
	const defender = genTestMon({ types: ["Ice"] });
	const move = createMove({ type: "Electric", base: 80, category: "Physical" });
	const battle = new Battle({
		attacker,
		defender,
		move,
		field: { weather: "Snow" },
	});
	const damage = battle.getDamage();
	// No defense boost (Mega Sol treats weather as Sun): base=37, rolls 85%–100%
	expect(getDamangeNumberFromResult(damage)).toEqual([
		31, 31, 32, 32, 32, 33, 33, 34, 34, 34, 35, 35, 35, 36, 36, 37,
	]);
});

test("Mega Sol: Weather Ball in clear skies becomes Fire-type at 100bp", () => {
	// Fire-type defender: Fire vs Fire = 0.5x
	// With 100bp: base=46, Sun boost 1.5x → 69, Fire vs Fire 0.5x → rolls
	// With 50bp (bug): base=23, Sun boost 1.5x → 34, Fire vs Fire 0.5x → much lower
	const attacker = genTestMon({ ability: "Mega Sol" });
	const defender = genTestMon({ types: ["Fire"] });
	const weatherBall = createMove({
		id: 311,
		base: 50,
		type: "Normal",
		category: "Special",
	});
	const battle = new Battle({
		attacker,
		defender,
		move: weatherBall,
		// No field weather at all
	});
	const damage = battle.getDamage();
	// 100bp, Sun boost 1.5x, Fire vs Fire 0.5x
	// base=46, *1.5=69, random [58..69], *0.5 each:
	expect(getDamangeNumberFromResult(damage)).toEqual([
		29, 29, 30, 30, 30, 31, 31, 31, 32, 32, 32, 33, 33, 33, 34, 34,
	]);
});

test("Scrappy: Normal move against Ghost-type ignores immunity", () => {
	const kangaskhan = genTestMon({
		types: ["Normal"],
		ability: "Scrappy",
		baseStat: { attack: 95 },
	});
	const gengar = genTestMon({
		types: ["Ghost", "Poison"],
		baseStat: { hp: 60, defense: 80 },
	});
	const normalMove = createMove({
		base: 120,
		type: "Normal",
		category: "Physical",
	});
	const battle = new Battle({
		attacker: kangaskhan,
		defender: gengar,
		move: normalMove,
	});
	const damage = battle.getDamage();
	// Without Scrappy, Normal vs Ghost = 0x (always misses)
	// With Scrappy, Normal vs Ghost = 1x (neutral)
	const actual = getDamangeNumberFromResult(damage);
	const expected = [
		78, 79, 79, 81, 82, 82, 84, 85, 85, 87, 87, 88, 90, 90, 91, 93,
	];
	expect(actual).toEqual(expected);
	expect(damage.factors.attacker.ability).toEqual(true);

	const aegislash = genTestMon({
		types: ["Ghost", "Steel"],
		baseStat: { hp: 60, defense: 140 },
	});

	battle.setPokemon("defender", aegislash);
	const damage2 = battle.getDamage();
	const actual2 = getDamangeNumberFromResult(damage2);
	const expected2 = [
		24, 24, 24, 25, 25, 26, 26, 26, 27, 27, 27, 27, 27, 28, 28, 29,
	];
	expect(actual2).toEqual(expected2);
	expect(damage2.factors.attacker.ability).toEqual(true);
});

test("Scrappy: Fighting move against Ghost-type ignores immunity", () => {
	const kangaskhan = genTestMon({
		ability: "Scrappy",
		baseStat: { attack: 95 },
	});
	const gengar = genTestMon({
		types: ["Ghost", "Poison"],
		baseStat: { hp: 60, defense: 80 },
	});
	const fightingMove = createMove({
		base: 75,
		type: "Fighting",
		category: "Physical",
	});
	const battle = new Battle({
		attacker: kangaskhan,
		defender: gengar,
		move: fightingMove,
	});
	const damage = battle.getDamage();
	const actual = getDamangeNumberFromResult(damage);
	const expected = [
		16, 16, 16, 17, 17, 17, 17, 17, 18, 18, 18, 18, 18, 19, 19, 19,
	];
	expect(actual).toEqual(expected);
	expect(damage.factors.attacker.ability).toEqual(true);
	const aegislash = genTestMon({
		types: ["Ghost", "Steel"],
		baseStat: { hp: 60, defense: 140 },
	});
	battle.setPokemon("defender", aegislash);
	const damage2 = battle.getDamage();
	const actual2 = getDamangeNumberFromResult(damage2);
	const expected2 = [
		42, 42, 42, 44, 44, 44, 44, 46, 46, 46, 46, 48, 48, 48, 48, 50,
	];
	expect(actual2).toEqual(expected2);
	expect(damage2.factors.attacker.ability).toEqual(true);
});

test("Scrappy: Non-Normal/Fighting move against Ghost-type does NOT bypass immunity", () => {
	const attacker = genTestMon({
		ability: "Scrappy",
		baseStat: { specialAttack: 100 },
	});
	const defender = genTestMon({
		types: ["Ghost"],
		baseStat: { hp: 100, specialDefense: 100 },
	});
	const darkMove = createMove({ base: 80, type: "Dark", category: "Special" });
	const battle = new Battle({ attacker, defender, move: darkMove });
	const damage = battle.getDamage();
	// Dark vs Ghost: 2x effectiveness (NOT bypassed by Scrappy)
	expect(damage.factors.attacker.ability).toBeUndefined();
});

test("Scrappy: Normal move against non-Ghost type uses normal effectiveness", () => {
	const attacker = genTestMon({
		ability: "Scrappy",
		baseStat: { attack: 100 },
	});
	const defender = genTestMon({
		types: ["Water"],
		baseStat: { hp: 100, defense: 100 },
	});
	const normalMove = createMove({
		base: 80,
		type: "Normal",
		category: "Physical",
	});
	const battle = new Battle({ attacker, defender, move: normalMove });
	const damage = battle.getDamage();
	// Normal vs Water: 1x (not affected by Scrappy)
	expect(damage.factors.attacker.ability).toBeUndefined();
});

test("Scrappy: Normal move against Tera Ghost deals neutral damage", () => {
	const attacker = genTestMon({
		ability: "Scrappy",
		baseStat: { attack: 100 },
	});
	const defender = genTestMon({
		types: ["Normal"],
		teraType: "Ghost",
		specialForm: "Tera",
		baseStat: { hp: 100, defense: 100 },
	});
	const normalMove = createMove({
		base: 80,
		type: "Normal",
		category: "Physical",
	});
	const battle = new Battle({ attacker, defender, move: normalMove });
	const damage = battle.getDamage();
	const actual = getDamangeNumberFromResult(damage);
	expect(actual[0]).toBeGreaterThan(0); // Should deal damage
	expect(damage.factors.attacker.ability).toEqual(true);
	expect(damage.factors.defender.isTera).toEqual(true);
});

test("Unaware attacker ignores defender defensive stat stages", () => {
	const attacker = genTestMon({
		types: ["Water"],
		stats: { attack: 120 },
		ability: "Unaware",
	});
	const defender = genTestMon({
		types: ["Fire"],
		stats: { hp: 170, defense: 110 },
	});
	const move = createMove({ type: "Water", base: 80, category: "Physical" });
	const battle = new Battle({ attacker, defender, move });

	const expected = getDamangeNumberFromResult(battle.getDamage());

	defender.statStage.defense = 2;
	let damage = battle.getDamage();
	expect(getDamangeNumberFromResult(damage)).toEqual(expected);
	expect(damage.factors.attacker.ability).toBe(true);

	defender.statStage.defense = -2;
	damage = battle.getDamage();
	expect(getDamangeNumberFromResult(damage)).toEqual(expected);
	expect(damage.factors.attacker.ability).toBe(true);
});

test("Unaware defender ignores attacker offensive stat stages", () => {
	const attacker = genTestMon({
		types: ["Electric"],
		stats: { specialAttack: 155 },
	});
	const defender = genTestMon({
		types: ["Water"],
		stats: { hp: 170, specialDefense: 110 },
		ability: "Unaware",
	});
	const move = createMove({ type: "Electric", base: 90, category: "Special" });
	const battle = new Battle({ attacker, defender, move });

	const expected = getDamangeNumberFromResult(battle.getDamage());

	attacker.statStage.specialAttack = 2;
	let damage = battle.getDamage();
	expect(getDamangeNumberFromResult(damage)).toEqual(expected);
	expect(damage.factors.defender.ability).toBe(true);

	attacker.statStage.specialAttack = -2;
	damage = battle.getDamage();
	expect(getDamangeNumberFromResult(damage)).toEqual(expected);
	expect(damage.factors.defender.ability).toBe(true);
});

test("Unaware defender ignores Body Press attacker's Defense stages", () => {
	const attacker = genTestMon({
		types: ["Fighting"],
		stats: { defense: 150 },
	});
	const defender = genTestMon({
		types: ["Normal"],
		stats: { hp: 170, defense: 110 },
		ability: "Unaware",
	});
	const bodyPress = createMove({
		type: "Fighting",
		base: 80,
		category: "Physical",
		id: 776,
	});
	const battle = new Battle({ attacker, defender, move: bodyPress });
	const expected = getDamangeNumberFromResult(battle.getDamage());

	attacker.statStage.defense = 2;
	let damage = battle.getDamage();
	expect(getDamangeNumberFromResult(damage)).toEqual(expected);
	expect(damage.factors.defender.ability).toBe(true);
	expect(damage.factors.attacker.atk).toBe("defense");

	attacker.statStage.defense = -2;
	damage = battle.getDamage();
	expect(getDamangeNumberFromResult(damage)).toEqual(expected);
	expect(damage.factors.defender.ability).toBe(true);
});

test("Unaware Foul Play user ignores target Attack stages", () => {
	const attacker = genTestMon({
		types: ["Dark"],
		stats: { attack: 80 },
		ability: "Unaware",
	});
	const defender = genTestMon({
		types: ["Psychic"],
		stats: { hp: 170, attack: 150, defense: 110 },
	});
	const foulPlay = createMove({
		type: "Dark",
		base: 95,
		category: "Physical",
		id: 492,
	});
	const battle = new Battle({ attacker, defender, move: foulPlay });
	const expected = getDamangeNumberFromResult(battle.getDamage());

	defender.statStage.attack = 2;
	let damage = battle.getDamage();
	expect(getDamangeNumberFromResult(damage)).toEqual(expected);
	expect(damage.factors.attacker.ability).toBe(true);
	expect(damage.factors.attacker.statFrom).toBe("Defender");

	defender.statStage.attack = -2;
	damage = battle.getDamage();
	expect(getDamangeNumberFromResult(damage)).toEqual(expected);
	expect(damage.factors.attacker.ability).toBe(true);
});

test("Unaware remains compatible with critical-hit stage ignoring", () => {
	const attacker = genTestMon({
		types: ["Fairy"],
		stats: { specialAttack: 155 },
		statStage: { specialAttack: -2 },
		ability: "Unaware",
	});
	const defender = genTestMon({
		types: ["Dark"],
		stats: { hp: 170, specialDefense: 110 },
		statStage: { specialDefense: 2 },
		ability: "Unaware",
	});
	const critMoonblast = createMove({
		type: "Fairy",
		base: 95,
		category: "Special",
		flags: { isCriticalHit: true },
	});
	const battle = new Battle({ attacker, defender, move: critMoonblast });
	const boostedDefender = getDamangeNumberFromResult(battle.getDamage());

	defender.statStage.specialDefense = -2;
	const droppedDefenderDamage = battle.getDamage();
	expect(getDamangeNumberFromResult(droppedDefenderDamage)).toEqual(
		boostedDefender,
	);
	expect(droppedDefenderDamage.factors.defender.ability).toBe(true);
	expect(droppedDefenderDamage.factors.move.isCriticalHit).toBe(true);
});

test("Unaware remains compatible with Sacred Sword defense-stage ignoring", () => {
	const attacker = genTestMon({
		types: ["Fighting"],
		stats: { attack: 170 },
		ability: "Unaware",
	});
	const defender = genTestMon({
		types: ["Dark"],
		stats: { hp: 170, defense: 110 },
	});
	const sacredSword = createMove({
		type: "Fighting",
		base: 90,
		category: "Physical",
		id: 533,
	});
	const battle = new Battle({ attacker, defender, move: sacredSword });
	const expected = getDamangeNumberFromResult(battle.getDamage());

	defender.statStage.defense = 6;
	let damage = battle.getDamage();
	expect(getDamangeNumberFromResult(damage)).toEqual(expected);
	expect(damage.factors.attacker.ability).toBe(true);

	defender.statStage.defense = -6;
	damage = battle.getDamage();
	expect(getDamangeNumberFromResult(damage)).toEqual(expected);
	expect(damage.factors.attacker.ability).toBe(true);
});

// Rolls independently checked with @smogon/calc 0.12.0 (Gen 9).
const dragonMawCases = [
	{
		name: "Dragon Claw",
		move: createMove({
			id: 337,
			base: 80,
			type: "Dragon",
			category: "Physical",
		}),
		without: [67, 69, 69, 70, 72, 72, 73, 73, 75, 75, 76, 76, 78, 78, 79, 81],
		with: [
			102, 103, 105, 106, 108, 108, 109, 111, 112, 114, 114, 115, 117, 118, 120,
			121,
		],
		applies: true,
	},
	{
		name: "Draco Meteor",
		move: createMove({
			id: 434,
			base: 130,
			type: "Dragon",
			category: "Special",
		}),
		without: [
			109, 111, 112, 114, 115, 117, 118, 120, 120, 121, 123, 124, 126, 127, 129,
			130,
		],
		with: [
			165, 166, 169, 171, 172, 175, 177, 178, 180, 183, 184, 186, 189, 190, 192,
			195,
		],
		applies: true,
	},
	{
		name: "Earthquake in doubles",
		move: createMove({
			id: 89,
			base: 100,
			type: "Ground",
			target: "allAdjacent",
		}),
		without: [43, 43, 44, 44, 45, 45, 46, 46, 47, 47, 48, 48, 49, 49, 50, 51],
		with: [43, 43, 44, 44, 45, 45, 46, 46, 47, 47, 48, 48, 49, 49, 50, 51],
		applies: false,
	},
];

test.each(dragonMawCases)("Dragon's Maw with $name", (scenario) => {
	const attackerInfo = {
		types: ["Dragon"] as ["Dragon"],
		stats: { attack: 150, specialAttack: 150 },
	};
	const defender = new Pokemon({
		stats: { defense: 100, specialDefense: 100 },
	});
	const battle = new Battle({
		attacker: new Pokemon(attackerInfo),
		defender,
		move: scenario.move,
	});
	const baseline = battle.getDamage();
	expect(getDamangeNumberFromResult(baseline)).toEqual(scenario.without);
	expect(baseline.factors.attacker.ability).toBeUndefined();

	for (const ability of [
		"Dragon's Maw",
		"Dragon’s Maw",
		"Dragon‘s Maw",
		"Dragon＇s Maw",
		"Dragon's Maw ",
		"dragonsmaw",
	]) {
		battle.setPokemon("attacker", new Pokemon({ ...attackerInfo, ability }));
		const result = battle.getDamage();
		expect(getDamangeNumberFromResult(result)).toEqual(scenario.with);
		expect(result.factors.attacker.ability).toBe(
			scenario.applies ? true : undefined,
		);
	}
});

const dragonEnergy = createMove({
	id: 820,
	base: 150,
	type: "Dragon",
	category: "Special",
	target: "allAdjacentFoes",
});

test.each([
	{
		name: "full HP",
		takenDamage: 0,
		power: 150,
		without: [
			96, 97, 99, 99, 100, 102, 103, 103, 105, 106, 108, 108, 109, 111, 112,
			114,
		],
		with: [
			142, 144, 145, 147, 148, 150, 151, 154, 156, 157, 159, 160, 162, 163, 165,
			168,
		],
	},
	{
		name: "half HP",
		takenDamage: 100,
		power: 75,
		without: [48, 48, 49, 49, 49, 51, 51, 51, 52, 52, 54, 54, 54, 55, 55, 57],
		with: [72, 73, 73, 75, 75, 76, 76, 78, 79, 79, 81, 81, 82, 82, 84, 85],
	},
	{
		name: "1 HP",
		takenDamage: 199,
		power: 1,
		without: Array<number>(16).fill(1),
		with: Array<number>(16).fill(1),
	},
	{
		name: "full HP with Dragon Tera",
		takenDamage: 0,
		power: 150,
		tera: true,
		without: [
			128, 130, 132, 132, 134, 136, 138, 138, 140, 142, 144, 144, 146, 148, 150,
			152,
		],
		with: [
			190, 192, 194, 196, 198, 200, 202, 206, 208, 210, 212, 214, 216, 218, 220,
			224,
		],
	},
])("Dragon Energy in doubles at $name", (scenario) => {
	const attacker = new Pokemon({
		types: ["Dragon"],
		stats: { hp: 200, specialAttack: 150 },
		takenDamage: scenario.takenDamage,
		specialForm: scenario.tera ? "Tera" : "None",
	});
	const defender = new Pokemon({
		stats: { defense: 100, specialDefense: 100 },
	});
	const battle = new Battle({ attacker, defender, move: dragonEnergy });
	expect(getBasePower(attacker, defender, dragonEnergy).operator).toBe(
		scenario.power,
	);

	expect(getDamangeNumberFromResult(battle.getDamage())).toEqual([
		...scenario.without,
	]);
	// Runtime assignment also normalizes imported ability names.
	Object.assign(attacker, { ability: " Dragon’s Maw " });
	const result = battle.getDamage();
	expect(getDamangeNumberFromResult(result)).toEqual([...scenario.with]);
	expect(result.factors.attacker.ability).toBe(true);
	expect(result.factors.field.isDouble).toBe(true);
	expect(result.factors.attacker.isTera).toBe(scenario.tera);
});

test("minimum Dragon Energy damage still respects type immunity", () => {
	const attacker = new Pokemon({
		types: ["Dragon"],
		stats: { hp: 200, specialAttack: 150 },
		takenDamage: 199,
		ability: "Dragon's Maw",
	});
	const defender = new Pokemon({ types: ["Fairy"] });
	const battle = new Battle({ attacker, defender, move: dragonEnergy });
	expect(getDamangeNumberFromResult(battle.getDamage())).toEqual(
		Array<number>(16).fill(0),
	);
});

test("Champions Zangoose stacks Facade and Toxic Boost to 280 power", () => {
	const attacker = new Pokemon({
		id: 335,
		name: "Zangoose",
		stats: { attack: 135 },
	});
	const defender = new Pokemon({ stats: { defense: 100, hp: 200 } });
	const move = createMove({
		id: 263,
		base: 70,
		type: "Normal",
		category: "Physical",
	});
	const options = { attacker, defender, move, field: {} };
	const battle = new Battle(options);

	expect(getPower(options).operator).toBe(70);
	attacker.status = "Badly Poisoned";
	expect(getPower(options).operator).toBe(140);

	attacker.ability = "Toxic Boost";
	expect(getPower(options).operator).toBe(280);
	const result = battle.getDamage();
	const equivalentMove = createMove({
		base: 280,
		type: "Normal",
		category: "Physical",
	});
	const equivalent = new Battle({
		attacker: new Pokemon({ stats: { attack: 135 } }),
		defender,
		move: equivalentMove,
	}).getDamage();
	expect(result.rolls).toEqual(equivalent.rolls);
	expect(result.factors.attacker.ability).toBe(true);
	expect(result.factors.attacker.status).toBe(true);
});
