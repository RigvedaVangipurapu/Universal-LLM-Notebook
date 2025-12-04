import type { Plugin } from 'vite';
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'fs';
import { join } from 'path';

export function htmlOrganizer(): Plugin {
  return {
    name: 'html-organizer',
    writeBundle(options, bundle) {
      const outDir = options.dir || 'dist';
      
      // Update popup HTML
      const popupHtml = join(outDir, 'index.html');
      if (existsSync(popupHtml)) {
        let content = readFileSync(popupHtml, 'utf-8');
        // Update script path - Vite will output popup.js in popup/ directory
        content = content.replace(
          /src="[^"]*popup[^"]*"/g,
          'src="./popup.js"'
        );
        // Fix asset paths to be relative
        content = content.replace(/href="\/assets\//g, 'href="../assets/');
        content = content.replace(/href="\/assets\//g, 'href="../assets/');
        // Create popup directory and move file
        const popupDir = join(outDir, 'popup');
        if (!existsSync(popupDir)) {
          mkdirSync(popupDir, { recursive: true });
        }
        writeFileSync(join(popupDir, 'popup.html'), content);
      }
      
      // Update dashboard HTML
      const dashboardHtml = join(outDir, 'dashboard.html');
      if (existsSync(dashboardHtml)) {
        let content = readFileSync(dashboardHtml, 'utf-8');
        // Update script path - Vite will output dashboard.js in dashboard/ directory
        content = content.replace(
          /src="[^"]*dashboard[^"]*"/g,
          'src="./dashboard.js"'
        );
        // Fix asset paths to be relative
        content = content.replace(/href="\/assets\//g, 'href="../assets/');
        content = content.replace(/href="\/assets\//g, 'href="../assets/');
        // Create dashboard directory and move file
        const dashboardDir = join(outDir, 'dashboard');
        if (!existsSync(dashboardDir)) {
          mkdirSync(dashboardDir, { recursive: true });
        }
        writeFileSync(join(dashboardDir, 'dashboard.html'), content);
      }
    }
  };
}

