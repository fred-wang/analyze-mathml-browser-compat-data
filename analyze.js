const assert = require('assert');

// https://github.com/mdn/browser-compat-data#mdnbrowser-compat-data
const bcd = require('@mdn/browser-compat-data');

// Consider Desktop version of chrome, firefox and safari (other browsers and
// mobile versions have the same MathML support). Also add "webkitmath" which
// will be used for WebKit support with MathMLCore flag enabled.
const browserList = ["chrome", "firefox", "safari", "webkitmath"];

function isSupported(statement) {
    // For an array, consider the first item, which is the most relevant entry.
    // https://github.com/mdn/browser-compat-data/blob/main/schemas/compat-data-schema.md#the-support_statement-object
    if (Array.isArray(statement))
        return isSupported(statement[0]);

    // The feature is still supported if it was added but not removed.
    return !statement.version_removed && statement.version_added;
}

//console.log(bcd.css.properties["text-transform"]["math-auto"])
//return;

function analyzeSupportFor(result, feature, featureName) {
    if (feature.__compat) {
        // This feature has compat data, count it.
        let isStandard = feature.__compat.status.standard_track;
        let counter = result[isStandard ? "standard" : "nonstandard"];
        counter.total++;

        browserList.forEach(browser => {
            // Fallback to safari if data for webkitmath does not exist.
            let statement = feature.__compat.support[browser];
            if (!statement && browser == "webkitmath")
                statement = feature.__compat.support["safari"];

            // Count browser support for
            let supported = isSupported(statement, browser);
            if (supported)
                counter[browser]++

            // Display warning messages for features that should be implemented
            // or removed.
            if (isStandard) {
                if (!supported)
                    console.warn(`warning: ${browser} does not support standard feature ${featureName}`);
            } else {
                if (supported)
                    console.warn(`warning: ${browser} supports non-standard feature ${featureName}`);
            }
        });
    }
    // Analayze support for subfeatures.
    for (let subfeature in feature) {
        if (subfeature == "__compat")
            continue;
        analyzeSupportFor(result, feature[subfeature],
                          `${featureName}.${subfeature}`);
    }
}

function analyzeAllMathMLData(featureList, calculatePercent) {
    // Initialize counters.
    let result = {};
    ["standard", "nonstandard"].forEach(key => {
        result[key] = { total: 0 };
        browserList.forEach(browser => {
            result[key][browser] = 0;
        });
    });

    // Count supported features.
    featureList.forEach(key => {
        let feature = bcd;
        key.split(".").forEach(subkey => {
            feature = feature[subkey];
        });
        analyzeSupportFor(result, feature, key);
    });

    if (!calculatePercent)
        return result;

    // Calculate percentage of standard features support + non-standard features
    // unsupported.
    result.percent = {};
    browserList.forEach(browser => {
        result.percent[browser] =
            100 *
            (
              result.standard[browser] +
              result.nonstandard.total - result.nonstandard[browser]
            ) /
            (result.standard.total + result.nonstandard.total);
    });
    return result;
}

// The following non-standard features are not supported by WebKit when
// MathMLCore is enabled.
[
    // November 2022 (BlinkOn 17)
    // https://people.igalia.com/fwang/2022-blink-on-17-shipping-mathml-in-chrome-109/#/20
    bcd.mathml.global_attributes.mathsize.small_normal_big,
    bcd.mathml.elements.mstyle.fontsize,
    bcd.mathml.elements.mstyle.background,
    bcd.mathml.elements.mstyle.color,
    bcd.mathml.elements.mstyle.fontstyle,
    bcd.mathml.elements.mstyle.fontweight,
    bcd.mathml.elements.mfrac.linethickness.named_spaces,
    bcd.mathml.elements.mfrac.linethickness.nonzero_unitless_values,
    bcd.mathml.elements.mfrac.linethickness.thin_medium_thick,
    bcd.mathml.elements.mfrac.denomalign,
    bcd.mathml.elements.mfrac.numalign,
    bcd.mathml.attribute_values.named_space,
    bcd.mathml.elements.mo.named_spaces,
    bcd.mathml.elements.mspace.named_spaces,
    bcd.mathml.global_attributes.mathsize.named_spaces,
    bcd.mathml.attribute_values.nonzero_unitless_values,
    bcd.mathml.elements.mo.nonzero_unitless_values,
    bcd.mathml.elements.mpadded.nonzero_unitless_values,
    bcd.mathml.global_attributes.mathsize.nonzero_unitless_values,

    // June 2026 (WEH)
    bcd.mathml.elements.semantics.advanced_visible_child_selection,
    bcd.mathml.elements.maction.actiontype,
    bcd.mathml.elements.maction.actiontype.toggle,
    bcd.mathml.elements.maction.selection,
    bcd.mathml.elements.mfenced,
    bcd.mathml.elements.mmultiscripts.subscriptshift,
    bcd.mathml.elements.mmultiscripts.superscriptshift,
    bcd.mathml.elements.msub.subscriptshift,
    bcd.mathml.elements.msubsup.subscriptshift,
    bcd.mathml.elements.msubsup.superscriptshift,
    bcd.mathml.elements.msup.superscriptshift,
    bcd.mathml.elements.semantics.advanced_visible_child_selection,
    // bcd.mathml.elements.menclose,
    // bcd.mathml.elements.menclose.notation,
    // bcd.mathml.elements.menclose.notation.actuarial,
    // bcd.mathml.elements.menclose.notation.bottom,
    // bcd.mathml.elements.menclose.notation.box,
    // bcd.mathml.elements.menclose.notation.circle,
    // bcd.mathml.elements.menclose.notation.downdiagonalstrike,
    // bcd.mathml.elements.menclose.notation.horizontalstrike,
    // bcd.mathml.elements.menclose.notation.left,
    // bcd.mathml.elements.menclose.notation.longdiv,
    // bcd.mathml.elements.menclose.notation.madruwb,
    // bcd.mathml.elements.menclose.notation.right,
    // bcd.mathml.elements.menclose.notation.roundedbox,
    // bcd.mathml.elements.menclose.notation.top,
    // bcd.mathml.elements.menclose.notation.updiagonalstrike,
    // bcd.mathml.elements.menclose.notation.verticalstrike,
    // bcd.mathml.elements.mo.accent,
    // bcd.mathml.elements.mtable.columnalign,
    // bcd.mathml.elements.mtable.columnlines,
    // bcd.mathml.elements.mtable.frame,
    // bcd.mathml.elements.mtable.rowalign,
    // bcd.mathml.elements.mtable.rowlines,
    // bcd.mathml.elements.mtd.columnalign,
    // bcd.mathml.elements.mtd.rowalign,
    // bcd.mathml.elements.mtr.columnalign,
    // bcd.mathml.elements.mtr.rowalign,

    // mathMLDisableHrefOnNonAnchorElement
    // bcd.mathml.global_attributes.href,
].forEach(feature => {
    assert.ok(!feature.__compat.status.standard_track);
    feature.__compat.support["webkitmath"] = {
        version_removed: 1234
    };
});

let mathmlResult = analyzeAllMathMLData([
    "mathml"
]);
console.log("MathML Core", mathmlResult.standard);

console.log("DOM API", analyzeAllMathMLData([
    "api.MathMLElement"
]));

console.log("SVG", analyzeAllMathMLData([
    "svg.global_attributes.requiredExtensions.mathml"
]));

console.log("CSS", analyzeAllMathMLData([
    "css.properties.display.math",
    "css.properties.font-family.math",
    "css.properties.font-size.math",
    "css.properties.math-depth",
    "css.properties.math-shift",
    "css.properties.math-style",
    "css.properties.text-transform.math-auto",
]));

console.log("Legacy MathML", mathmlResult.nonstandard);
