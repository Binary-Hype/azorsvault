@inject('vaultStatus', 'App\\Services\\VaultStatus')
@extends('layouts.codex')
@use('Illuminate\Support\Number')
@use('Illuminate\Support\Str')

@php
    $mcpUrl = url('/mcp/mtg');
    $toolCount = $vaultStatus->toolCountInWords();

    /*
     * The parameters of search-cards-advanced: paired parameters count as one
     * filter and `limit` is not a filter. Every filter count on this page is
     * taken from this list.
     */
    $filters = [
        'name', 'mana_cost', 'oracle_text', 'type_line', 'subtype', 'colors', 'color_identity', 'rarity', 'set',
        'keyword', 'power + toughness', 'cmc + cmc_operator', 'format', 'legality', 'max_edhrec_rank', 'game_changer',
    ];
    $filterCount = Number::spell(count($filters));

    $questions = [
        [
            'ask' => 'My 6/6 has trample and deathtouch. They block with a 4/4. How much goes through?',
            'answer' => 'Five. One damage is lethal, the rest tramples over.',
            'source' => 'Rules 702.2c and 702.19b, word for word if you want them',
        ],
        [
            'ask' => 'Is my Atraxa deck legal?',
            'answer' => 'Not yet. Mana Crypt is banned, Lightning Bolt is the wrong colour and there are two Cultivates.',
            'source' => 'Two Game Changers, so bracket 3 at the lowest. Reads lists from Moxfield, Archidekt and MTG Arena',
        ],
        [
            'ask' => 'Which cheap blue counterspells do Commander players use most?',
            'answer' => 'Counterspell, still. Then An Offer You Can’t Refuse, Arcane Denial, Negate and Swan Song.',
            'source' => 'By EDHREC rank, two mana or less',
        ],
    ];

    $keys = [
        'search-card' => 'Look up one card by its exact name, in its newest printing',
        'search-cards' => 'Look up a whole list of cards in one go, up to 100 names',
        'search-cards-advanced' => 'Find cards by any mix of colour, cost, text, type, format and more',
        'search-rules' => 'Search the Comprehensive Rules and the glossary',
        'get-rule' => 'Read one rule with its subrules, a chapter or a glossary term',
        'check-legality' => 'See where a card is legal, banned or restricted, and if it is a Game Changer',
        'get-banned-list' => 'Get the full banned or restricted list of a format',
        'validate-deck' => 'Check a Commander deck for size, singleton, colours, bans and bracket',
    ];

    $clients = [
        'Claude' => [
            'steps' => ['Open Customize, then Connectors', 'Choose Add, then “Add custom connector”, and paste this address', 'Press Connect and ask something about Magic'],
            'code' => $mcpUrl,
        ],
        'Claude Code' => [
            'steps' => ['Run this in your terminal', 'Start Claude Code and ask away'],
            'code' => "claude mcp add --transport http azorsvault {$mcpUrl}",
        ],
        'ChatGPT' => [
            'steps' => ['Open Plugins on the web and press the plus button', 'Choose “Add custom MCP server” and paste this address', 'Pick “No authentication”'],
            'code' => $mcpUrl,
        ],
        'Cursor' => [
            'steps' => ['Add this to ~/.cursor/mcp.json', 'Reload Cursor'],
            'code' => json_encode(['mcpServers' => ['azorsvault' => ['url' => $mcpUrl]]], JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES),
        ],
        'VS Code' => [
            'steps' => ['Run this in your terminal', 'Open the chat in agent mode'],
            'code' => "code --add-mcp '".json_encode(['name' => 'azorsvault', 'type' => 'http', 'url' => $mcpUrl], JSON_UNESCAPED_SLASHES)."'",
        ],
    ];
@endphp

@push('structured-data')
    <x-json-ld :data="[
        '@context' => 'https://schema.org',
        '@type' => 'SoftwareApplication',
        '@id' => route('home').'#app',
        'name' => 'Azorsvault',
        'applicationCategory' => 'DeveloperApplication',
        'applicationSubCategory' => 'MCP server',
        'operatingSystem' => 'Any',
        'url' => route('home'),
        'description' => 'A Model Context Protocol server for Magic: The Gathering. It gives Claude read-only tools over every Scryfall card, its rulings, format legality and the Comprehensive Rules, plus Commander deck validation.',
        'inLanguage' => 'en',
        'isAccessibleForFree' => true,
        'offers' => ['@type' => 'Offer', 'price' => '0', 'priceCurrency' => 'EUR'],
        'publisher' => ['@id' => route('home').'#organization'],
        'featureList' => [
            'Card lookup by name, newest printing',
            'Batch card lookup for decklists, up to 100 names',
            'Advanced card search across '.$filterCount.' stackable filters',
            'Full-text search of the Comprehensive Rules and glossary',
            'Rule, chapter, section and glossary lookup with subrules',
            'Per-format legality, Game Changer and Reserved List status',
            'Complete banned and restricted lists per format',
            'Commander decklist validation with bracket detection',
        ],
    ]"/>
@endpush

@push('head')
    <noscript><style>.vault-backdrop { background-image: url('/vault-door.webp') !important; } .vault-loader { display: none !important; }</style></noscript>
@endpush

@section('header_class', 'absolute inset-x-0 top-0')

@section('backdrop')
    <div class="vault-backdrop" data-state="loading" aria-hidden="true">
        <div class="vault-loader">
            <div class="relative h-36 w-36 lg:h-44 lg:w-44">
                <x-seal detailed class="h-full w-full opacity-70"/>
                <svg viewBox="0 0 168 168" fill="none" class="vault-loader-arc absolute inset-0 h-full w-full">
                    <circle cx="84" cy="84" r="80" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-dasharray="110 393" class="text-gold-bright"/>
                </svg>
            </div>
            <span class="font-display text-[20px] text-parchment/80">Opening the vault…</span>
        </div>
        <canvas data-vault-door></canvas>
        <div class="vault-veil vault-veil-hall is-on" data-veil="hall"></div>
        <div class="vault-veil vault-veil-low" data-veil="low"></div>
        <div class="vault-veil vault-veil-left" data-veil="left"></div>
        <div class="vault-veil vault-veil-right" data-veil="right"></div>
        <div class="vault-veil vault-veil-full" data-veil="full"></div>
    </div>
@endsection

{{--
    Every section with a data-scene is one stop of the camera in
    resources/js/vault-door.js, in this order. data-uses-veil names the darkness
    its text needs behind it.
--}}
@section('content')
    <div class="vault-text relative z-10">
        <section id="top" data-scene="hall" data-uses-veil="hall" class="flex min-h-[115vh] flex-col items-center px-5 pt-[56vh] text-center lg:pt-[62vh]">
            <h1 class="font-display text-[clamp(40px,5.4vw,80px)] leading-[1.06] text-balance text-[#f3ecd9]">Every Magic card is behind this door</h1>
            <p class="mt-3.5 mb-6 max-w-[50ch] text-[21px] leading-normal text-pretty">So are the ban lists and the whole rulebook. Azorsvault hands Claude the key, so it looks things up and stops guessing.</p>
            <a href="#connect" class="vault-plate inline-flex min-h-14.5 items-center justify-center px-10 font-display text-[19px] text-[#1d1403] no-underline [text-shadow:none]">Take the key</a>
        </section>

        <section data-scene="threshold" data-uses-veil="low" class="flex min-h-[180vh] flex-col items-center justify-end px-5 pb-[40vh] text-center">
            <h2 class="max-w-[24ch] font-display text-[clamp(36px,4.2vw,62px)] leading-[1.1] text-balance text-[#f3ecd9]">Mind the step. It is older than the reserved list</h2>
        </section>

        <section id="ask" data-scene="ask" data-uses-veil="left" class="flex min-h-[125vh] flex-col justify-center px-5 py-[12vh] sm:px-10 lg:px-[6vw]">
            <div class="w-full max-w-[560px]">
                <h2 class="font-display text-[clamp(36px,4.2vw,62px)] leading-[1.1] text-balance text-[#f3ecd9]">Ask, and it goes looking</h2>
                <div class="mt-6 border-t border-gold/55">
                    @foreach ($questions as $question)
                        <details name="ask" class="group border-b border-gold/55" @if ($loop->first) open @endif>
                            <summary class="cursor-pointer list-none py-4 text-[21px] leading-snug text-parchment/85 transition-colors group-open:text-[#fff8e6] hover:text-[#fff8e6] [&::-webkit-details-marker]:hidden">{{ $question['ask'] }}</summary>
                            <p class="pb-1 text-[21px] leading-snug text-mana">{{ $question['answer'] }}</p>
                            <p class="pb-5 text-[17px]">{{ $question['source'] }}</p>
                        </details>
                    @endforeach
                </div>
            </div>
        </section>

        <section data-scene="news" data-uses-veil="right" class="flex min-h-screen flex-col items-start justify-center px-5 py-[12vh] sm:px-10 lg:items-end lg:px-[6vw]">
            <div class="flex w-full max-w-[560px] flex-col gap-4.5 text-[20px] leading-normal">
                <h2 class="font-display text-[clamp(36px,4.2vw,62px)] leading-[1.1] text-balance text-[#f3ecd9]">Griselbrand is out. Did anyone tell your AI?</h2>
                <p>He came off the Commander ban list in December 2026. An AI that learned Magic before that will still call him banned, and sound sure about it.</p>
                <p>The vault takes in new cards every night and checks for new rules every week. Your AI reads what is true today.</p>
            </div>
        </section>

        <section id="keys" data-scene="keys" data-uses-veil="full" class="flex flex-col items-center px-5 py-[20vh] sm:px-10">
            <h2 class="text-center font-display text-[clamp(36px,4.2vw,62px)] leading-[1.1] text-balance text-[#f3ecd9]">{{ ucfirst($toolCount) }} keys on the ring</h2>
            <ul class="mt-12 grid w-full max-w-[1180px] grid-cols-2 gap-x-7 gap-y-10 lg:grid-cols-4">
                @foreach ($keys as $tool => $opens)
                    <li class="flex flex-col items-center gap-1 text-center">
                        <x-vault-key :tool="$tool" class="mb-2.5 h-[150px] w-28"/>
                        <code class="font-mono text-[15px] text-mana">{{ $tool }}</code>
                        <span class="text-[18px] leading-snug text-pretty">{{ $opens }}</span>
                    </li>
                @endforeach
            </ul>
            <p class="mt-11 max-w-[900px] text-center text-[18px] leading-relaxed">
                The third key turns {{ $filterCount }} ways:
                @foreach ($filters as $filter)
                    <code class="font-mono text-[14.5px] text-gold-bright">{{ $filter }}</code>{{ $loop->last ? '' : ',' }}
                @endforeach
            </p>
        </section>

        <section id="connect" data-scene="heart" data-uses-veil="right" class="flex min-h-screen flex-col items-start justify-center px-5 py-[14vh] sm:px-10 lg:items-end lg:px-[6vw]">
            <div class="w-full max-w-[600px]" data-tabs>
                <h2 class="font-display text-[clamp(36px,4.2vw,62px)] leading-[1.1] text-balance text-[#f3ecd9]">Take the key with you</h2>
                <p class="mt-3 text-[20px]">Free, no account. It can read the vault and nothing else.</p>

                <div role="tablist" aria-label="Your AI app" class="mt-7 flex flex-wrap gap-x-6 gap-y-1">
                    @foreach ($clients as $client => $setup)
                        <button
                            type="button"
                            role="tab"
                            id="tab-{{ Str::slug($client) }}"
                            aria-controls="setup-{{ Str::slug($client) }}"
                            aria-selected="{{ $loop->first ? 'true' : 'false' }}"
                            @unless ($loop->first) tabindex="-1" @endunless
                            class="min-h-11.5 cursor-pointer border-b-2 border-transparent text-[19px] text-parchment/85 transition-colors hover:text-[#fff8e6] aria-selected:border-gold aria-selected:text-[#fff8e6]"
                        >{{ $client }}</button>
                    @endforeach
                </div>

                @foreach ($clients as $client => $setup)
                    <div role="tabpanel" id="setup-{{ Str::slug($client) }}" aria-labelledby="tab-{{ Str::slug($client) }}" @unless ($loop->first) hidden @endunless>
                        <ol class="my-5 flex flex-col gap-1.5 text-[20px] leading-snug">
                            @foreach ($setup['steps'] as $step)
                                <li class="flex gap-3.5"><b class="text-gold-bright">{{ $loop->iteration }}</b><span>{{ $step }}</span></li>
                            @endforeach
                        </ol>
                        <div class="flex flex-col border border-gold bg-ink/90 outline outline-offset-4 outline-gold/40 sm:flex-row">
                            <pre class="m-0 flex-1 px-5 py-4.5 font-mono text-[13px] leading-relaxed break-words whitespace-pre-wrap [overflow-wrap:anywhere] sm:text-[14.5px]">{{ $setup['code'] }}</pre>
                            <x-copy-button
                                :value="$setup['code']"
                                :label="'Copy the setup for '.$client"
                                class="flex min-h-13 shrink-0 cursor-pointer items-center justify-center bg-gold px-6 text-[17px] font-bold text-[#1d1403] transition-colors [text-shadow:none] hover:bg-gold-bright"
                            />
                        </div>
                    </div>
                @endforeach

                <p class="mt-8 flex items-center gap-3 text-[17px]">
                    <span class="codex-live-dot h-2 w-2 shrink-0 rounded-full bg-live"></span>
                    <span>{{ implode(' · ', $vaultStatus->segments()) }}</span>
                </p>
            </div>
        </section>
    </div>
@endsection
