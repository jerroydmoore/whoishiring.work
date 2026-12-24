// "/pattern/flags", e.g. "/node\.?js/i"
const delimitedRegex = /^\/(.+)\/([gims]*)$/s;
// "(?flags)pattern", e.g. "(?i)node\.?js". JavaScript does not support a leading inline flag group.
const inlineFlagsRegex = /^\(\?([ims]+)\)(.*)$/s;

/**
 * Convert the user's search text to a RegExp. Searches are case sensitive unless the "i" flag is given.
 * Throws a SyntaxError when the pattern is invalid.
 */
export function parseSearchPattern(searchPattern) {
  let source = searchPattern;
  let flags = '';

  const delimited = delimitedRegex.exec(source);
  if (delimited) {
    [, source, flags] = delimited;
  }
  const inline = inlineFlagsRegex.exec(source);
  if (inline) {
    flags += inline[1];
    source = inline[2];
  }

  // RegExp rejects repeated flags. "g" is dropped because it makes RegExp.test() stateful,
  // which would skip matches when the same RegExp is tested against many posts.
  flags = [...new Set(flags)].filter((flag) => flag !== 'g').join('');
  return new RegExp(source, flags);
}
