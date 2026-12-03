import type { Stat, TeraTypes, Type } from "../damage/config";
import type { Flags } from "../typeUtils";
import { normalizeAbility } from "./ability";
import type { Ability, Item } from "./typeHelper";

export type Gender = "Male" | "Female" | "Unknown";

type Status =
	| "Healthy"
	| "Burned"
	| "Poisoned"
	| "Badly Poisoned"
	| "Asleep"
	| "Frozen"
	| "Paralyzed";

type PokemonFlags = Flags<
	| "helpingHand"
	| "powerSpot"
	| "steelySpirit"
	| "charge"
	| "hasEvolution"
	| "lightScreen"
	| "reflect"
	| "hasFriendGuard"
>;

type StatStages = Omit<Stat, "hp">;

type Nature = {
	plus?: keyof StatStages;
	minus?: keyof StatStages;
};

type SpecialForms = "None" | "Mega" | "Dynamax" | "GigaDynamax" | "Tera";

type PokemonType = [Type] | [Type, Type];
type JsonBodyResponse = {
	json: () => Promise<unknown>;
};

export type StatRuleset = "champions" | "mainSeries";
type PokemonInfo = {
	id?: number; // ID from national dex
	name?: string;
	level: number; // affect stat & damage calculation; default 50;
	types: PokemonType; // Fire, Water, etc.
	baseStat: Stat;
	statRuleset: StatRuleset;
	effortValues: Stat;
	individualValues: Stat;
	nature?: Nature;
	stats?: Stat; // can be set manually or derived from baseStat & EV & IV & nature. If this is set manually then other inputs are ignored.
	statStage: StatStages;
	weight: number; // affect related damage calculation like Grass Knot.
	ability?: Ability;
	item?: Item;
	originalItem?: string;
	teraType?: TeraTypes; // null mean not in tera form.
	specialForm: SpecialForms; // special form like Mega, Dynamax, GigaDynamax, Tera
	gender: Gender;
	status: Status;
	flags?: PokemonFlags;
	moves: Array<string>;
	sprite?: string;
	takenDamage: number;
};
type ToggleTeraOption =
	| {
			isTera: true;
			type?: TeraTypes;
	  }
	| {
			isTera: false;
	  };

interface IPokemon extends PokemonInfo {
	getStats: () => Stat;
	getStat: (key: keyof Stat) => number;
	setFlags: (flags: PokemonFlags) => void;
	toggleTera: (option: ToggleTeraOption) => void;
	initWithId: (
		id: number,
		option?: {
			statRuleset?: StatRuleset;
			effortValues?: Partial<Stat>;
			individualValues?: Partial<Stat>;
			statStage: Partial<StatStages>;
			nature?: Nature;
			item?: Item;
			teraType?: TeraTypes;
			status?: Status;
			level?: number;
			gender?: Gender;
			flags?: PokemonFlags;
		},
	) => void;
	setNature: (nature: Nature) => void;
	isFainted: () => boolean;
	initBattleStatus: () => void;
}

export class Pokemon implements IPokemon {
	id?: number;
	name?: string;
	level: number;
	types: PokemonType;
	teraType: TeraTypes;
	specialForm: SpecialForms;
	isMega = false;
	isDynamax = false;
	isGDynamax = false;
	weight: number;
	declare ability?: Ability;
	gender: Gender;
	status: Status;
	baseStat: Stat;
	statRuleset: StatRuleset;
	effortValues: Stat;
	individualValues: Stat;
	stats?: Stat;
	statStage: StatStages;
	nature: {
		plus?: keyof StatStages;
		minus?: keyof StatStages;
	};

	item?: Item;
	originalItem: string | undefined;
	flags?: PokemonFlags;
	moves: Array<string>;
	sprite?: string;
	takenDamage = 0;
	constructor(
		info?: {
			id?: number;
		} & Partial<
			Omit<
				PokemonInfo,
				| "id"
				| "stats"
				| "baseStat"
				| "individualValues"
				| "effortValues"
				| "statStage"
				| "ability"
			>
		> & {
				ability?: string;
				stats?: Partial<Stat>;
				baseStat?: Partial<Stat>;
				individualValues?: Partial<Stat>;
				effortValues?: Partial<Stat>;
				statRuleset?: StatRuleset;
				statStage?: Partial<StatStages>;
			},
	) {
		this.id = info?.id;
		this.name = info?.name;
		this.level = info?.level ?? 50;
		// fetch pokemon infomation by id
		this.types = info?.types ?? ["Normal"];
		this.teraType = info?.teraType || this.types[0];
		this.specialForm = info?.specialForm ?? "None";
		this.weight = info?.weight ?? 0;
		let ability = normalizeAbility(info?.ability);
		// Keep ability as an own enumerable property for spreading and serialization.
		Object.defineProperty(this, "ability", {
			configurable: true,
			enumerable: true,
			get: () => ability,
			set: (input: string | undefined) => {
				ability = normalizeAbility(input);
			},
		});
		this.gender = info?.gender ?? "Unknown";
		this.status = info?.status ?? "Healthy";
		this.item = info?.item;
		this.originalItem = info?.originalItem;
		// stats
		if (info?.stats) {
			this.stats = genDefaultStat(info?.stats);
		}
		this.baseStat = genDefaultBaseStat(info?.baseStat);
		this.individualValues = genDefaultIV(info?.individualValues);
		this.statRuleset = info?.statRuleset ?? "champions";
		this.effortValues = genDefaultEv(info?.effortValues);
		this.validateStatConfig();
		this.statStage = genDefaultStage(info?.statStage);
		this.nature = info?.nature ?? {};
		this.flags = info?.flags;
		this.moves = info?.moves ?? [];
		this.sprite = info?.sprite;
		this.takenDamage = info?.takenDamage ?? 0;
	}

	getStat(key: keyof Stat, countStageChanges = true): number {
		// before init
		if (!this.stats && !this.baseStat) {
			throw new Error("Please init pokemon with ID or manually set stats");
		}
		if (key === "hp") {
			if (this.stats?.hp) {
				return this.stats.hp;
			}
			return this.getHp(
				this.baseStat[key],
				this.individualValues[key],
				this.getInvestmentValue(key),
			);
		}
		const statStages = countStageChanges ? this.statStage[key] : 0;
		if (this.stats?.[key]) {
			return modifyStatByStageChange(this.stats[key], statStages);
		}
		return this.getTargetStat(
			key,
			this.baseStat[key],
			this.individualValues[key],
			this.getInvestmentValue(key),
			statStages,
		);
	}
	getStats(countStageChanges = true): Stat {
		if (!this.stats && !this.baseStat) {
			throw new Error("Please init pokemon with ID or manually set stats");
		}
		const baseStatEntries = Object.keys(this.baseStat) as Array<keyof Stat>;
		return baseStatEntries.reduce((pre, key) => {
			pre[key] = this.getStat(key, countStageChanges);
			return pre;
		}, {} as Stat);
	}
	setFlags(flags: PokemonFlags) {
		this.flags = this.flags ? Object.assign(this.flags, flags) : flags;
	}
	setNature(nature: Nature) {
		this.nature = this.nature ? Object.assign(this.nature, nature) : nature;
	}
	toggleTera(option: ToggleTeraOption) {
		if (option.isTera && option.type) {
			this.teraType = option.type;
			this.specialForm = "Tera";
		} else {
			this.specialForm = "None";
		}
	}
	isFainted() {
		return this.getStat("hp") < this.takenDamage;
	}
	async initWithId(
		id: number,
		option?: {
			statRuleset?: StatRuleset;
			effortValues?: Partial<Stat>;
			individualValues?: Partial<Stat>;
			statStage: Partial<StatStages>;
		},
	) {
		this.id = id;
		try {
			const response = (await fetch(
				`https://pokeapi.co/api/v2/pokemon/${id}`,
			)) as unknown as JsonBodyResponse;
			const data = (await response.json()) as {
				stats: Array<{ base_stat: number; stat: { name: string } }>;
				types:
					| [{ type: { name: string } }]
					| [{ type: { name: string } }, { type: { name: string } }];
				weight: number;
			};
			for (let i = 0; i < data.stats.length; i++) {
				const stat = data.stats[i];
				switch (stat?.stat.name) {
					case "hp":
					case "attack":
					case "defense":
					case "speed":
						this.baseStat[stat.stat.name] = stat.base_stat;
						break;
					case "special-attack":
						this.baseStat.specialAttack = stat.base_stat;
						break;
					case "special-defense":
						this.baseStat.specialDefense = stat.base_stat;
						break;
					default:
						return;
				}
			}
			this.weight = data.weight;
			this.types = data.types.map((type) =>
				capitalize(type.type.name),
			) as PokemonType;
			if (option?.effortValues) {
				this.effortValues = Object.assign(
					this.effortValues,
					option.effortValues,
				);
			}
			if (option?.statRuleset) {
				this.statRuleset = option.statRuleset;
			}
			this.validateStatConfig();
			if (option?.individualValues) {
				this.individualValues = Object.assign(
					this.individualValues,
					option.individualValues,
				);
			}
			if (option?.statStage) {
				this.statStage = Object.assign(this.statStage, option.statStage);
			}
		} catch (err) {
			console.log("Failed to init pokemon from pokeapi: ", err);
			throw new Error("Failed to init pokemon from pokeapi");
		}
	}
	initBattleStatus() {
		this.takenDamage = 0;
		this.specialForm = "None";
		this.status = "Healthy";
		this.flags = undefined;
		this.statStage = {
			attack: 0,
			defense: 0,
			specialAttack: 0,
			specialDefense: 0,
			speed: 0,
		};
	}
	private getHp(base: number, iv: number, investmentValue: number): number {
		// Shedinja
		if (this.id === 292) return 1;
		return (
			Math.trunc(
				((base * 2 + iv + this.getContributionTerm(investmentValue)) *
					this.level) /
					100,
			) +
			10 +
			this.level
		);
	}
	private getTargetStat(
		key: keyof StatStages,
		base: number,
		iv: number,
		investmentValue: number,
		stateStages: number,
	): number {
		return modifyStatByStageChange(
			Math.trunc(
				(Math.trunc(
					((base * 2 + iv + this.getContributionTerm(investmentValue)) *
						this.level) /
						100,
				) +
					5) *
					this.getNatureModifer(key),
			),
			stateStages,
		);
	}
	private getNatureModifer(key: keyof StatStages): number {
		if (key === this.nature.plus) return 1.1;
		if (key === this.nature.minus) return 0.9;
		return 1;
	}
	private getInvestmentValue(key: keyof Stat): number {
		return this.effortValues[key];
	}
	private getContributionTerm(investmentValue: number): number {
		if (this.statRuleset === "mainSeries") {
			return Math.trunc(investmentValue / 4);
		}
		return investmentValue * 2;
	}
	private validateStatConfig() {
		if (this.statRuleset !== "champions") {
			return;
		}
		const stats = Object.values(this.effortValues);
		for (const value of stats) {
			if (!Number.isInteger(value) || value < 0 || value > 32) {
				throw new Error(
					"Invalid effortValues in champions mode: each stat must be an integer between 0 and 32",
				);
			}
		}
		const total = stats.reduce((sum, value) => sum + value, 0);
		if (total > 66) {
			throw new Error(
				"Invalid effortValues in champions mode: total must be less than or equal to 66",
			);
		}
	}

	isTera() {
		return this.specialForm === "Tera";
	}
}

function genDefaultStat(partial?: Partial<Stat>): Stat {
	return Object.assign(
		{
			hp: 100,
			attack: 100,
			defense: 100,
			specialAttack: 100,
			specialDefense: 100,
			speed: 100,
		} satisfies Stat,
		partial,
	);
}

function genDefaultBaseStat(partial?: Partial<Stat>): Stat {
	return Object.assign(
		{
			hp: 100,
			attack: 100,
			defense: 100,
			specialAttack: 100,
			specialDefense: 100,
			speed: 100,
		} satisfies Stat,
		partial,
	);
}

function genDefaultIV(partial?: Partial<Stat>): Stat {
	return Object.assign(
		{
			hp: 31,
			attack: 31,
			defense: 31,
			specialAttack: 31,
			specialDefense: 31,
			speed: 31,
		} satisfies Stat,
		partial,
	);
}

function genDefaultEv(partial?: Partial<Stat>): Stat {
	return Object.assign(
		{
			hp: 0,
			attack: 0,
			defense: 0,
			specialAttack: 0,
			specialDefense: 0,
			speed: 0,
		} satisfies Stat,
		partial,
	);
}

function genDefaultStage(partial?: Partial<StatStages>): StatStages {
	return Object.assign(
		{
			attack: 0,
			defense: 0,
			specialAttack: 0,
			specialDefense: 0,
			speed: 0,
		} satisfies StatStages,
		partial,
	);
}

function capitalize<T extends string>(s: T) {
	return (s[0]?.toUpperCase() + s.slice(1)) as Capitalize<typeof s>;
}

function modifyStatByStageChange(stat: number, stageChange: number): number {
	return Math.trunc(
		stageChange > 0
			? (stat * (2 + stageChange)) / 2
			: (stat * 2) / (2 - stageChange),
	);
}
