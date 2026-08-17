const BOLD_UPPER = "𝗔𝗕𝗖𝗗𝗘𝗙𝗚𝗛𝗜𝗝𝗞𝗟𝗠𝗡𝗢𝗣𝗤𝗥𝗦𝗧𝗨𝗩𝗪𝗫𝗬𝗭";
const BOLD_LOWER = "𝗮𝗯𝗰𝗱𝗲𝗳𝗴𝗵𝗶𝗷𝗸𝗹𝗺𝗻𝗼𝗽𝗾𝗿𝘀𝘁𝘂𝘃𝘄𝘅𝘆𝘇";
const BOLD_DIGITS = "𝟬𝟭𝟮𝟯𝟰𝟱𝟲𝟳𝟴𝟵";

const ITALIC_UPPER = "𝘈𝘉𝘊𝘋𝘌𝘍𝘎𝘏𝘐𝘑𝘒𝘓𝘔𝘕𝘖𝘗𝘘𝘙𝘚𝘛𝘜𝘝𝘞𝘟𝘠𝘡";
const ITALIC_LOWER = "𝘢𝘣𝘤𝘥𝘦𝘧𝘨𝘩𝘪𝘫𝘬𝘭𝘮𝘯𝘰𝘱𝘲𝘳𝘴𝘵𝘶𝘷𝘸𝘹𝘺𝘻";

const BOLD_ITALIC_UPPER = "𝘼𝘽𝘾𝘿𝙀𝙁𝙂𝙃𝙄𝙅𝙆𝙇𝙈𝙉𝙊𝙋𝙌𝙍𝙎𝙏𝙐𝙑𝙒𝙓𝙔𝙕";
const BOLD_ITALIC_LOWER = "𝙖𝙗𝙘𝙙𝙚𝙛𝙜𝙝𝙞𝙟𝙠𝙡𝙢𝙣𝙤𝙥𝙦𝙧𝙨𝙩𝙪𝙫𝙬𝙭𝙮𝙯";

function toArray(str: string): string[] {
  return [...str];
}

const boldUpperArr = toArray(BOLD_UPPER);
const boldLowerArr = toArray(BOLD_LOWER);
const boldDigitsArr = toArray(BOLD_DIGITS);
const italicUpperArr = toArray(ITALIC_UPPER);
const italicLowerArr = toArray(ITALIC_LOWER);
const boldItalicUpperArr = toArray(BOLD_ITALIC_UPPER);
const boldItalicLowerArr = toArray(BOLD_ITALIC_LOWER);

function mapChar(
  char: string,
  style: "bold" | "italic" | "boldItalic"
): string {
  const code = char.charCodeAt(0);

  if (code >= 65 && code <= 90) {
    const idx = code - 65;
    if (style === "bold") return boldUpperArr[idx];
    if (style === "italic") return italicUpperArr[idx];
    return boldItalicUpperArr[idx];
  }

  if (code >= 97 && code <= 122) {
    const idx = code - 97;
    if (style === "bold") return boldLowerArr[idx];
    if (style === "italic") return italicLowerArr[idx];
    return boldItalicLowerArr[idx];
  }

  if (code >= 48 && code <= 57 && style === "bold") {
    return boldDigitsArr[code - 48];
  }

  return char;
}

export function toUnicodeBold(text: string): string {
  return [...text].map((c) => mapChar(c, "bold")).join("");
}

export function toUnicodeItalic(text: string): string {
  return [...text].map((c) => mapChar(c, "italic")).join("");
}

export function toUnicodeBoldItalic(text: string): string {
  return [...text].map((c) => mapChar(c, "boldItalic")).join("");
}

export function htmlToLinkedInText(html: string): string {
  const div = document.createElement("div");
  div.innerHTML = html;

  function processNode(node: Node): string {
    if (node.nodeType === Node.TEXT_NODE) {
      return node.textContent || "";
    }

    if (node.nodeType !== Node.ELEMENT_NODE) return "";

    const el = node as HTMLElement;
    const tag = el.tagName.toLowerCase();
    let innerText = "";

    el.childNodes.forEach((child) => {
      innerText += processNode(child);
    });

    if (tag === "strong" || tag === "b") {
      if (el.querySelector("em, i")) {
        return innerText;
      }
      return toUnicodeBold(innerText);
    }

    if (tag === "em" || tag === "i") {
      const parent = el.parentElement;
      if (parent && (parent.tagName === "STRONG" || parent.tagName === "B")) {
        return toUnicodeBoldItalic(innerText);
      }
      return toUnicodeItalic(innerText);
    }

    if (tag === "u") {
      return innerText;
    }

    if (tag === "s" || tag === "del") {
      return [...innerText].map((c) => c + "̶").join("");
    }

    if (tag === "p") {
      return innerText + "\n\n";
    }

    if (tag === "br") {
      return "\n";
    }

    if (tag === "li") {
      return "• " + innerText + "\n";
    }

    if (tag === "ul" || tag === "ol") {
      return innerText;
    }

    return innerText;
  }

  let result = "";
  div.childNodes.forEach((child) => {
    result += processNode(child);
  });

  return result.replace(/\n{3,}/g, "\n\n").trim();
}
