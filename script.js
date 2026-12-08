const searchPages = [
  { title: "Home", href: "index.html", words: "emperor penguins emperor overview winter antarctica field guide home" },
  { title: "Life & habitat", href: "habitat.html", words: "life habitat antarctica sea ice winter breeding egg chick huddle feathers blubber adaptation food" },
  { title: "Gallery", href: "gallery.html", words: "gallery photographs photos images colony juvenile swimming penguins ice" },
  { title: "Donate & conservation", href: "donate.html", words: "donate donation donations support conservation help protect charity adoption ocean wildlife" },
  { title: "Quick facts", href: "facts.html", words: "facts size height weight diet fish squid krill dive conservation status" },
  { title: "Sources", href: "sources.html", words: "sources references research credits licenses photo images citations" }
  ,{ title: "Penguin Game", href: "game.html", words: "game play snake penguin fish squid krill score" }
];

document.querySelectorAll(".site-search").forEach((form) => {
  const input = form.querySelector("input");
  const results = form.querySelector(".search-results");

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const query = input.value.trim().toLowerCase();
    results.replaceChildren();

    if (!query) {
      results.textContent = "Type a topic to search the guide.";
      results.classList.add("is-open");
      return;
    }

    const matches = searchPages.filter((page) =>
      query.split(/\s+/).some((term) => `${page.title} ${page.words}`.toLowerCase().includes(term))
    );

    if (matches.length === 0) {
      results.textContent = `No pages found for “${input.value.trim()}”. Try “habitat”, “chick”, or “facts”.`;
    } else {
      const heading = document.createElement("span");
      heading.className = "search-label";
      heading.textContent = "Explore a page";
      results.append(heading);

      matches.forEach((page) => {
        const link = document.createElement("a");
        link.href = page.href;
        link.textContent = `${page.title} →`;
        results.append(link);
      });
    }

    results.classList.add("is-open");
  });

  input.addEventListener("input", () => {
    results.classList.remove("is-open");
  });

  document.addEventListener("click", (event) => {
    if (!form.contains(event.target)) results.classList.remove("is-open");
  });
});

const galleryItems = Array.from(document.querySelectorAll(".gallery-item"));
const lightbox = document.querySelector(".lightbox");

if (lightbox && galleryItems.length > 0) {
  const image = lightbox.querySelector(".lightbox-image");
  const caption = lightbox.querySelector(".lightbox-caption");
  const count = lightbox.querySelector(".lightbox-count");
  let activeIndex = 0;

  const showImage = (index) => {
    activeIndex = (index + galleryItems.length) % galleryItems.length;
    const thumbnail = galleryItems[activeIndex].querySelector("img");
    image.src = thumbnail.src;
    image.alt = thumbnail.alt;
    caption.textContent = galleryItems[activeIndex].querySelector("i").textContent;
    count.textContent = `${String(activeIndex + 1).padStart(2, "0")} / ${String(galleryItems.length).padStart(2, "0")}`;
  };

  galleryItems.forEach((item, index) => {
    item.addEventListener("click", () => {
      showImage(index);
      lightbox.showModal();
    });
  });

  lightbox.querySelector(".lightbox-close").addEventListener("click", () => lightbox.close());
  lightbox.querySelector(".lightbox-prev").addEventListener("click", () => showImage(activeIndex - 1));
  lightbox.querySelector(".lightbox-next").addEventListener("click", () => showImage(activeIndex + 1));

  lightbox.addEventListener("click", (event) => {
    if (event.target === lightbox) lightbox.close();
  });

  lightbox.addEventListener("keydown", (event) => {
    if (event.key === "ArrowLeft") showImage(activeIndex - 1);
    if (event.key === "ArrowRight") showImage(activeIndex + 1);
  });
}
