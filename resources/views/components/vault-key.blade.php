@props(['tool'])

@php
    /* Each tool turns its own key: the bow hints at what it opens, the teeth just differ. */
    [$bow, $teeth] = match ($tool) {
        'search-card' => ['<circle cx="50" cy="34" r="24"/><circle cx="50" cy="34" r="10"/>', 'h16v10h-10v8h10'],
        'search-cards' => ['<circle cx="36" cy="38" r="16"/><circle cx="64" cy="38" r="16"/><circle cx="50" cy="18" r="13"/>', 'h20v8h-8v6h12v8'],
        'search-cards-advanced' => ['<path d="M20 12H80L60 40V58H40V40z"/><path d="M34 22H66"/>', 'h14v6h8v6h-8v8h16'],
        'search-rules' => ['<path d="M50 20C38 10 24 12 18 14V48C28 45 40 46 50 54C60 46 72 45 82 48V14C76 12 62 10 50 20zV54"/>', 'h18v16h-6v-8'],
        'get-rule' => ['<path d="M26 8H74V58H26z"/><path d="M36 22H64M36 32H64M36 42H54"/>', 'h12v8h8v8h-8v8'],
        'check-legality' => ['<path d="M50 6V58M18 18H82M18 18L8 38H28zM82 18L72 38H92z"/>', 'h20v6h-10v6h10v6h-10'],
        'get-banned-list' => ['<circle cx="50" cy="32" r="26"/><path d="M32 50L68 14"/>', 'h16v20h-6v-12'],
        'validate-deck' => ['<path d="M20 12H60V58H20zM60 16L80 22 70 58H60"/><path d="M30 34l8 9 14-18"/>', 'h10v6h10v6h-10v10h16'],
    };
@endphp

<svg viewBox="0 0 100 150" fill="none" aria-hidden="true" {{ $attributes }}>
    <g stroke="#5f4715" stroke-width="9" stroke-linejoin="round">{!! $bow !!}<path d="M50 58V142M50 112{{ $teeth }}"/></g>
    <g stroke="currentColor" class="text-gold-bright" stroke-width="5" stroke-linejoin="round">{!! $bow !!}<path d="M50 58V142M50 112{{ $teeth }}"/></g>
    <path d="M48 62V140" stroke="#fff0c4" stroke-width="1.3"/>
    <path d="M50 62c-4 6-7 9-7 13a7 7 0 0 0 14 0c0-4-3-7-7-13z" fill="currentColor" class="text-mana" stroke="#5f4715" stroke-width="1.5"/>
</svg>
