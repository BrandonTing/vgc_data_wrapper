import abilities from "../../data/ability.json";
import showdownAbilities from "../../data/sd/abilities.json";

function toAbilityId(name: string): string {
	return name
		.normalize("NFKC")
		.toLowerCase()
		.replace(/[^a-z0-9]/g, "");
}

const abilityNamesById = new Map<string, string>();
for (const { name } of Object.values(showdownAbilities)) {
	abilityNamesById.set(toAbilityId(name), name);
}
for (const name of Object.keys(abilities)) {
	abilityNamesById.set(toAbilityId(name), name);
}

export function findAbilityName(input: string): string | undefined {
	return abilityNamesById.get(toAbilityId(input));
}

export function normalizeAbility(input?: string): string | undefined {
	const name = input?.normalize("NFKC").replace(/[‘’]/g, "'").trim();
	// Preserve custom names for callers that supply abilities outside the catalogs.
	return name ? (findAbilityName(name) ?? name) : undefined;
}
