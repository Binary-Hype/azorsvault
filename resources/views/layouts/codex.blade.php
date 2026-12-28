@inject('latinFonts', 'App\\Services\\LatinFonts')
@inject('vaultStatus', 'App\\Services\\VaultStatus')
@use('Illuminate\Support\Facades\View')
@use('Illuminate\Support\HtmlString')
@php
    /*
     * Section content arrives already escaped, so these are echoed raw. The
     * social title follows the page title, and the social description follows
     * the page's own description before falling back to the short site line.
     */
    $title = View::yieldContent('title', 'Azorsvault — Magic: The Gathering MCP Server for Claude');
    $description = View::yieldContent('description', 'An MCP server for Magic: The Gathering. Card search, format legality and the Comprehensive Rules — sealed in one vault, and Claude already knows the knock.');
    $ogTitle = View::yieldContent('og_title', new HtmlString($title));
    $ogDescription = View::yieldContent('og_description', View::hasSection('description') ? new HtmlString($description) : 'An MCP server for Magic: The Gathering, wired into Claude.');
@endphp
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>{!! $title !!}</title>
    <meta name="description" content="{!! $description !!}">

    {{-- Let search engines show full snippets and the large card image. --}}
    <meta name="robots" content="index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1">

    {{-- current() drops the query string, so tracking parameters collapse onto one canonical URL. --}}
    <link rel="canonical" href="{{ url()->current() }}">

    <meta property="og:type" content="website">
    <meta property="og:site_name" content="Azorsvault">
    <meta property="og:locale" content="en_US">
    <meta property="og:title" content="{!! $ogTitle !!}">
    <meta property="og:description" content="{!! $ogDescription !!}">
    <meta property="og:url" content="{{ url()->current() }}">
    <meta property="og:image" content="{{ url('/og-image.jpg') }}">
    <meta property="og:image:type" content="image/jpeg">
    <meta property="og:image:width" content="1200">
    <meta property="og:image:height" content="630">
    <meta property="og:image:alt" content="A candlelit stone hall with the Azorsvault seal as a round vault door, beside the words: Every Magic card is behind this door">

    <meta name="twitter:card" content="summary_large_image">
    <meta name="twitter:title" content="{!! $ogTitle !!}">
    <meta name="twitter:description" content="{!! $ogDescription !!}">
    <meta name="twitter:image" content="{{ url('/og-image.jpg') }}">
    <meta name="twitter:image:alt" content="A candlelit stone hall with the Azorsvault seal as a round vault door, beside the words: Every Magic card is behind this door">

    <meta name="theme-color" content="#060b1a">

    <link rel="alternate" type="application/xml" title="Sitemap" href="{{ route('sitemap') }}">

    <link rel="icon" type="image/svg+xml" href="/logo.svg">
    <link rel="icon" type="image/png" sizes="128x128" href="/icon.png">
    <link rel="icon" type="image/jpeg" sizes="736x736" href="/icon.jpeg">
    {{-- iOS paints transparent icons black, so the home screen gets its own tile. --}}
    <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png">
    <link rel="shortcut icon" href="/favicon.ico">

    {{-- Sitewide entity graph: who publishes this, and what the site is. --}}
    <x-json-ld :data="[
        '@context' => 'https://schema.org',
        '@graph' => [
            [
                '@type' => 'Organization',
                '@id' => route('home').'#organization',
                'name' => 'Azorsvault',
                'url' => route('home'),
                'logo' => url('/icon.png'),
                'sameAs' => ['https://github.com/Binary-Hype'],
            ],
            [
                '@type' => 'WebSite',
                '@id' => route('home').'#website',
                'name' => 'Azorsvault',
                'url' => route('home'),
                'description' => 'An MCP server for Magic: The Gathering: card search, format legality and the Comprehensive Rules, wired into Claude.',
                'inLanguage' => 'en',
                'publisher' => ['@id' => route('home').'#organization'],
            ],
        ],
    ]"/>

    @stack('structured-data')
    @stack('head')

    {{-- Ahead of the font CSS: the latin files render every page, and having
         them before first paint is what keeps the swap from reflowing. --}}
    {{ $latinFonts->preloadTags() }}

    {{-- Only the basic-latin @font-face rules; the package would inline all of them. --}}
    {{ $latinFonts->toStyleTag() }}

    @vite(['resources/css/app.css', 'resources/js/app.js'])
</head>
<body class="bg-ink text-parchment font-sans antialiased">
    <a href="#content" class="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2 focus:rounded-[3px] focus:bg-ink-2 focus:border focus:border-gold/45 focus:text-parchment">Skip to content</a>
    <div class="codex-bg relative min-h-screen isolate overflow-hidden">
        @yield('backdrop')

        <header class="{{ View::yieldContent('header_class', 'relative border-b border-gold/25') }} z-10 flex items-center justify-between gap-x-6 gap-y-3 px-5 py-5 sm:px-10 lg:px-16">
            <a href="{{ route('home') }}" class="flex min-h-11 items-center gap-3.5 text-parchment no-underline">
                @unless (request()->routeIs('home'))
                    <x-seal detailed class="w-13 h-13" stroke="2.4"/>
                @endunless
                <span class="font-display text-[28px] leading-none">Azorsvault</span>
            </a>
            <nav aria-label="Main" class="flex items-center gap-x-7 text-[18px]">
                <a href="{{ route('home') }}#ask" class="hidden min-h-11 items-center hover:text-gold-bright transition-colors sm:inline-flex">Ask</a>
                <a href="{{ route('home') }}#keys" class="hidden min-h-11 items-center hover:text-gold-bright transition-colors sm:inline-flex">The {{ $vaultStatus->toolCountInWords() }} keys</a>
                <a href="{{ route('home') }}#connect" class="inline-flex min-h-11 items-center hover:text-gold-bright transition-colors">Connect</a>
            </nav>
        </header>

        <main id="content">
            @yield('content')
        </main>

        <footer class="relative z-10 border-t border-gold/25 bg-ink px-5 pt-12 pb-8 sm:px-10 lg:px-16">
            <div class="mx-auto flex max-w-[1180px] flex-col justify-between gap-10 md:flex-row">
                <div class="flex items-center gap-4">
                    <x-seal detailed class="w-16 h-16 shrink-0" stroke="2.2"/>
                    <div class="flex flex-col gap-1.5">
                        <span class="font-display text-[30px] leading-none">Azorsvault</span>
                        <span class="text-[17px] text-parchment/65">Kept by one small server, and open at every hour</span>
                    </div>
                </div>
                <div class="grid grid-cols-1 gap-8 text-[17px] sm:grid-cols-2 sm:gap-16">
                    <nav aria-label="Elsewhere" class="flex flex-col gap-2.5">
                        <a href="https://github.com/Binary-Hype" class="text-parchment/75 hover:text-parchment transition-colors">GitHub</a>
                        <a href="https://modelcontextprotocol.io" class="text-parchment/75 hover:text-parchment transition-colors">The MCP specification</a>
                        <a href="https://magic.wizards.com/en/rules" class="text-parchment/75 hover:text-parchment transition-colors">The Comprehensive Rules</a>
                    </nav>
                    <nav aria-label="The fine print" class="flex flex-col gap-2.5">
                        <a href="https://scryfall.com/docs/api" class="text-parchment/75 hover:text-parchment transition-colors">Scryfall, who keeps the cards</a>
                        <a href="{{ route('imprint') }}" class="text-parchment/75 hover:text-parchment transition-colors">Imprint</a>
                        <a href="{{ route('privacy') }}" class="text-parchment/75 hover:text-parchment transition-colors">Privacy Policy</a>
                    </nav>
                </div>
            </div>
            <p class="mx-auto mt-10 max-w-[1180px] border-t border-gold/20 pt-5 text-[15px] text-parchment/60">Azorsvault is unofficial and not affiliated with Wizards of the Coast. Card data comes from Scryfall.</p>
        </footer>
    </div>
</body>
</html>
