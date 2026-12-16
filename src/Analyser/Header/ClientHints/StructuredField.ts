/**
 * Parser for the subset of RFC 8941 structured field values that the
 * User-Agent Client Hints headers use: lists of strings with parameters,
 * single strings and booleans.
 *
 * Values that do not parse are treated as absent, so a malformed or spoofed
 * header never throws.
 *
 * @internal
 */

interface ListItem {
  value: string;
  params: Record<string, string | boolean | null>;
}

interface Cursor {
  input: string;
  position: number;
}

class StructuredField {
  /**
   * Parse a list, such as the value of Sec-CH-UA. Returns one entry for every
   * string item; items of other types are skipped.
   */
  static parseList(value: string | null | undefined): ListItem[] {
    const result: ListItem[] = [];
    const cursor: Cursor = { input: '' + (value ?? ''), position: 0 };
    const length = cursor.input.length;

    StructuredField.skipWhitespace(cursor);

    while (cursor.position < length) {
      if (cursor.input[cursor.position] === '"') {
        const item = StructuredField.parseQuotedString(cursor);
        if (item === null) {
          return result;
        }

        const params = StructuredField.parseParameters(cursor);
        result.push({ value: item, params });
      } else {
        /* Inner lists, tokens, numbers and byte sequences are not used by these headers: skip to the next comma outside a string */
        let quoted = false;

        while (cursor.position < length && (quoted || cursor.input[cursor.position] !== ',')) {
          if (quoted && cursor.input[cursor.position] === '\\') {
            cursor.position++;
          } else if (cursor.input[cursor.position] === '"') {
            quoted = !quoted;
          }

          cursor.position++;
        }
      }

      StructuredField.skipWhitespace(cursor);

      if (cursor.position < length) {
        if (cursor.input[cursor.position] !== ',') {
          return result;
        }

        cursor.position++;
        StructuredField.skipWhitespace(cursor);
      }
    }

    return result;
  }

  /**
   * Parse a single string, such as the value of Sec-CH-UA-Platform. Returns null
   * if the value is not a string.
   */
  static parseString(value: string | null | undefined): string | null {
    const input = ('' + (value ?? '')).trim();

    if (input === '' || input[0] !== '"') {
      return null;
    }

    const cursor: Cursor = { input, position: 0 };
    const result = StructuredField.parseQuotedString(cursor);

    if (cursor.position !== input.length) {
      return null;
    }

    return result;
  }

  /**
   * Parse a boolean, such as the value of Sec-CH-UA-Mobile. Returns null if the
   * value is not a boolean.
   */
  static parseBoolean(value: string | null | undefined): boolean | null {
    const input = ('' + (value ?? '')).trim();

    if (input === '?1') {
      return true;
    }

    if (input === '?0') {
      return false;
    }

    return null;
  }

  private static parseQuotedString(cursor: Cursor): string | null {
    const { input } = cursor;
    const length = input.length;
    let result = '';

    cursor.position++;

    while (cursor.position < length) {
      const char = input[cursor.position];
      cursor.position++;

      if (char === '\\') {
        if (cursor.position >= length) {
          return null;
        }

        const next = input[cursor.position];
        cursor.position++;

        if (next !== '"' && next !== '\\') {
          return null;
        }

        result += next;
      } else if (char === '"') {
        return result;
      } else if (char.charCodeAt(0) < 0x20 || char.charCodeAt(0) > 0x7e) {
        return null;
      } else {
        result += char;
      }
    }

    return null;
  }

  private static parseParameters(cursor: Cursor): Record<string, string | boolean | null> {
    const { input } = cursor;
    const length = input.length;
    const params: Record<string, string | boolean | null> = {};

    while (cursor.position < length && input[cursor.position] === ';') {
      cursor.position++;
      while (cursor.position < length && input[cursor.position] === ' ') {
        cursor.position++;
      }

      const key = /^[a-z*][a-z0-9_\-.*]*/.exec(input.substring(cursor.position));
      if (!key) {
        break;
      }

      cursor.position += key[0].length;
      params[key[0]] = true;

      if (cursor.position < length && input[cursor.position] === '=') {
        cursor.position++;

        if (cursor.position < length && input[cursor.position] === '"') {
          params[key[0]] = StructuredField.parseQuotedString(cursor);
        } else {
          const bare = /^[^;,\s]*/.exec(input.substring(cursor.position));
          const token = bare ? bare[0] : '';
          params[key[0]] = token;
          cursor.position += token.length;
        }
      }
    }

    return params;
  }

  private static skipWhitespace(cursor: Cursor): void {
    while (
      cursor.position < cursor.input.length &&
      (cursor.input[cursor.position] === ' ' || cursor.input[cursor.position] === '\t')
    ) {
      cursor.position++;
    }
  }
}

export = StructuredField;
