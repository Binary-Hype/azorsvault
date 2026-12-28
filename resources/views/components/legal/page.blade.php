@props(['heading'])

{{-- Shared shell for the imprint and privacy pages so their spacing cannot drift apart. --}}
<article class="relative z-10 mx-auto max-w-[720px] px-7 py-20 sm:px-10 sm:py-24">
    <div class="text-center mb-12">
        <h1 class="font-display leading-none text-[clamp(44px,7vw,72px)] m-0 text-[#f3ecd9]">{{ $heading }}</h1>
    </div>

    <div class="space-y-4 text-[17px] leading-relaxed text-parchment/75">
        {{ $slot }}
    </div>
</article>
