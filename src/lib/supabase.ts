// Lightweight shim to avoid crashing frontend while migrating to MongoDB-backed APIs.
// This provides a chainable interface used in the app but returns empty data/error-free responses.
type Chain = any;

function makeChain(): Chain {
	const chain: any = {};
	const noop = () => chain;
	chain.select = noop;
	chain.eq = noop;
	chain.is = noop;
	chain.order = noop;
	chain.limit = noop;
	chain.lt = noop;
	chain.delete = noop;
	chain.single = noop;
	chain.insert = async (payload: any) => ({ data: payload, error: null });
	// thenable so `await supabase.from(...).select()` resolves
	chain.then = async (resolve: any) => resolve({ data: [] });
	return chain;
}

export const supabase = {
	from: (_table: string) => makeChain(),
};
