#!/usr/bin/env python3
"""Take multiple targeted screenshots from a webpage at different scroll positions."""
import sys
import os
from pathlib import Path
from playwright.sync_api import sync_playwright


def multi_screenshot(url: str, output_dir: str, width: int = 1080, height: int = 1440):
    Path(output_dir).mkdir(parents=True, exist_ok=True)

    # Leave bottom 220px for subtitles → capture area = 1220px
    capture_h = height - 220

    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        # Use wide viewport to get desktop layout, then we crop
        page = browser.new_page(viewport={"width": width, "height": capture_h}, device_scale_factor=2)

        print(f"Navigating to {url}...")
        page.goto(url, timeout=20000, wait_until="networkidle")
        page.wait_for_timeout(3000)

        # Remove cookie banners and nav bars
        for selector in [
            "[class*='cookie']", "[id*='cookie']", "[class*='consent']",
            "[class*='banner']", "nav", ".globalnav", "#globalnav",
            ".localnav", "#localnav",
        ]:
            try:
                for el in page.locator(selector).all():
                    el.evaluate("el => el.style.display = 'none'")
            except Exception:
                pass

        page.wait_for_timeout(500)

        # Get page height
        page_height = page.evaluate("document.body.scrollHeight")
        print(f"Page height: {page_height}px")

        # Define scroll positions to capture key sections
        # We'll take screenshots at strategic positions
        scroll_positions = [
            (0, "hero"),           # Hero/product image at top
            (800, "product"),      # Product detail
            (1600, "specs"),       # Specs/features
            (2400, "performance"), # Performance data
            (3200, "price"),       # Pricing
        ]

        results = []
        for i, (scroll_y, label) in enumerate(scroll_positions):
            if scroll_y >= page_height:
                break
            page.evaluate(f"window.scrollTo(0, {scroll_y})")
            page.wait_for_timeout(800)

            filename = f"slide_{i+1:02d}_{label}.png"
            filepath = os.path.join(output_dir, filename)
            page.screenshot(path=filepath, full_page=False)
            results.append(filename)
            print(f"  [{i+1}] scroll={scroll_y} → {filename}")

        browser.close()

    print(f"\nDone: {len(results)} screenshots saved to {output_dir}")
    return results


if __name__ == "__main__":
    url = sys.argv[1] if len(sys.argv) > 1 else "https://www.apple.com/newsroom/2026/03/apple-introduces-the-new-macbook-air-with-m5/"
    output = sys.argv[2] if len(sys.argv) > 2 else "public/slides"
    multi_screenshot(url, output)
