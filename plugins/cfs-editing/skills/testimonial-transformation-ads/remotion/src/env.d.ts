// webpack's require.context, used by Root.tsx to pick up every short in src/shorts/.
declare const require: {
	context(path: string, deep: boolean, filter: RegExp): {keys(): string[]; (key: string): any};
};
