# Improvements ranked by value versus effort

| Rank | Improvement                                                                 | User value / effort | Reason                                                                                                                  | Decision                                     |
| ---- | --------------------------------------------------------------------------- | ------------------- | ----------------------------------------------------------------------------------------------------------------------- | -------------------------------------------- |
| 1    | Durable local workspace and explicit cloud sync failures                    | Very high / medium  | Logging must survive refresh and never claim a failed save succeeded                                                    | Implemented                                  |
| 2    | Complete workout sessions with set history and refresh recovery             | Very high / medium  | Turns the training demo into a useful daily tracker                                                                     | Implemented                                  |
| 3    | Real schedule CRUD, date/status/search filters and calendar export          | High / medium       | Makes weekly planning actionable and portable                                                                           | Implemented                                  |
| 4    | Persisted meal plans with one-click food logging                            | High / medium       | Connects planning to actual nutritional records without invented food data                                              | Implemented                                  |
| 5    | Real analytics, progress, personal records and CSV/JSON export              | High / medium       | Gives understandable feedback based exclusively on recorded data                                                        | Implemented                                  |
| 6    | Account/goal settings, keyboard-friendly UI and honest service/error states | High / medium       | Supports personalization, accessibility and failure recovery across every route                                         | Implemented                                  |
| 7    | Opt-in community competition                                                | Medium / high       | Restored with explicit consent, aggregate-only sharing and actual weekly counts                                         | Implemented in restoration                   |
| 8    | Wearable integrations                                                       | Medium / very high  | Requires vendor credentials, consent and integration-specific validation                                                | Defer; remove simulated connections          |
| 9    | Privacy-preserving product usage analytics                                  | Medium / medium     | Requires an explicit privacy/retention decision and a production destination                                            | Defer; provide operational health and CI     |
| 10   | Recipe discovery and verified food database                                 | Medium / high       | Authored recipes with estimated nutrition restore planning; verified barcode/food-provider integration remains optional | Recipe studio implemented; provider deferred |

The latest UI adapts the supplied cream/forest/sage reference throughout the restored application. No seeded histories, fabricated people, placebo AI actions, invented health predictions or fake device connections in the delivered product.

## Restored capability decisions

The original UI contained more product breadth than the first repair retained. RESTORATION.md maps the restored modules to the original experience. Community rankings now use explicit opt-in aggregates; recipe discovery now includes an authored eight-recipe catalogue with visibly estimated nutrition, adjustable servings and combined ingredient lists.

The original camera/barcode and voice modes inserted canned food records, device buttons simulated connections, and several health/forecast panels used fixed numbers. Those simulations are not treated as completed integrations. Camera/barcode/OCR, voice nutrition parsing and automatic wearables need a selected provider or supported device API, appropriate consent and live acceptance tests. Manual labels, favorites, reusable portions, recipe planning and measurement CSV imports are available now. No paid service or additional SDK was introduced.

## Supplied UI implementation

The requested reference is applied throughout the restored product: a pinned hero with scroll-controlled video, two-tone heading, glass pill navigation, animated all-pages drawer, guided onboarding tour, local fonts, Lucide icons, consistent light forms/cards/tabs/charts/dialogs and responsive layouts. Scroll motion respects reduced motion, data saving and hidden/offscreen pages. The public landing page leads to an empty local workspace or the existing cloud account flow. All previously restored capabilities remain available; no Sites skill or stack migration was used.
