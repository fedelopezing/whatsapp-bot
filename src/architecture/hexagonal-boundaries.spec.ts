import * as fs from 'node:fs';
import * as path from 'node:path';

const SRC_ROOT = path.resolve(__dirname, '..');
const BUSINESS_MODULES = ['tenants', 'whatsapp'] as const;
const FORBIDDEN_DOMAIN_PACKAGES = [
  '@nestjs/',
  'typeorm',
  'axios',
  'openai',
  'resend',
  'express',
];
const FORBIDDEN_APP_PACKAGES = ['typeorm', 'axios', 'openai', 'resend'];

function collectSourceFiles(dir: string): string[] {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  const files: string[] = [];

  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...collectSourceFiles(fullPath));
    } else if (
      entry.isFile() &&
      entry.name.endsWith('.ts') &&
      !entry.name.endsWith('.spec.ts')
    ) {
      files.push(fullPath);
    }
  }

  return files;
}

function extractImports(content: string): string[] {
  const results: string[] = [];
  const regex =
    /(?:import|export)\s+(?:type\s+)?(?:[^'"]*?\s+from\s+)?['"]([^'"]+)['"]/g;

  let match: RegExpExecArray | null;
  while ((match = regex.exec(content)) !== null) {
    results.push(match[1]);
  }
  return results;
}

function resolveImportPath(fromFile: string, specifier: string): string | null {
  if (!specifier.startsWith('.')) {
    return null;
  }
  return path.resolve(path.dirname(fromFile), specifier).replace(/\\/g, '/');
}

function toRelSrc(absPath: string): string {
  return path.relative(SRC_ROOT, absPath).replace(/\\/g, '/');
}

describe('Hexagonal architecture boundaries (CONSTITUTION.md)', () => {
  const allFiles = collectSourceFiles(SRC_ROOT);

  it('keeps domain layers pure from frameworks, SDKs, outer layers, and other modules', () => {
    const violations: string[] = [];

    for (const file of allFiles) {
      const rel = toRelSrc(file);
      const moduleMatch = rel.match(/^(tenants|whatsapp)\/domain\//);
      if (!moduleMatch) continue;

      const ownModule = moduleMatch[1];
      const imports = extractImports(fs.readFileSync(file, 'utf8'));

      for (const spec of imports) {
        if (FORBIDDEN_DOMAIN_PACKAGES.some((pkg) => spec.startsWith(pkg))) {
          violations.push(`${rel} -> forbidden package "${spec}"`);
          continue;
        }

        const resolved = resolveImportPath(file, spec);
        if (!resolved) continue;
        const targetRel = toRelSrc(resolved);

        if (
          targetRel.startsWith(`${ownModule}/application`) ||
          targetRel.startsWith(`${ownModule}/infrastructure`)
        ) {
          violations.push(`${rel} -> outer layer "${targetRel}"`);
        }

        const otherModules = BUSINESS_MODULES.filter((m) => m !== ownModule);
        if (otherModules.some((other) => targetRel.startsWith(`${other}/`))) {
          violations.push(`${rel} -> cross-module import "${targetRel}"`);
        }
      }
    }

    expect(violations).toEqual([]);
  });

  it('keeps application layers decoupled from infrastructure, ORM, SDKs, and other modules', () => {
    const violations: string[] = [];

    for (const file of allFiles) {
      const rel = toRelSrc(file);
      const moduleMatch = rel.match(/^(tenants|whatsapp)\/application\//);
      if (!moduleMatch) continue;

      const ownModule = moduleMatch[1];
      const imports = extractImports(fs.readFileSync(file, 'utf8'));

      for (const spec of imports) {
        if (FORBIDDEN_APP_PACKAGES.some((pkg) => spec.startsWith(pkg))) {
          violations.push(`${rel} -> forbidden package "${spec}"`);
          continue;
        }

        const resolved = resolveImportPath(file, spec);
        if (!resolved) continue;
        const targetRel = toRelSrc(resolved);

        if (targetRel.startsWith(`${ownModule}/infrastructure`)) {
          violations.push(`${rel} -> infrastructure "${targetRel}"`);
        }

        const otherModules = BUSINESS_MODULES.filter((m) => m !== ownModule);
        if (otherModules.some((other) => targetRel.startsWith(`${other}/`))) {
          violations.push(`${rel} -> cross-module import "${targetRel}"`);
        }
      }
    }

    expect(violations).toEqual([]);
  });

  it('prevents cross-module infrastructure or domain coupling', () => {
    const violations: string[] = [];

    for (const file of allFiles) {
      const rel = toRelSrc(file);
      const moduleMatch = rel.match(/^(tenants|whatsapp)\/infrastructure\//);
      if (!moduleMatch) continue;

      const ownModule = moduleMatch[1];
      const imports = extractImports(fs.readFileSync(file, 'utf8'));

      for (const spec of imports) {
        const resolved = resolveImportPath(file, spec);
        if (!resolved) continue;
        const targetRel = toRelSrc(resolved);

        const otherModules = BUSINESS_MODULES.filter((m) => m !== ownModule);
        for (const other of otherModules) {
          if (
            targetRel.startsWith(`${other}/domain`) ||
            targetRel.startsWith(`${other}/infrastructure`)
          ) {
            violations.push(
              `${rel} -> forbidden cross-module layer "${targetRel}"`,
            );
          }
        }
      }
    }

    expect(violations).toEqual([]);
  });

  it('keeps src/common agnostic of business modules', () => {
    const violations: string[] = [];

    for (const file of allFiles) {
      const rel = toRelSrc(file);
      if (!rel.startsWith('common/')) continue;

      const imports = extractImports(fs.readFileSync(file, 'utf8'));
      for (const spec of imports) {
        const resolved = resolveImportPath(file, spec);
        if (!resolved) continue;
        const targetRel = toRelSrc(resolved);

        if (BUSINESS_MODULES.some((m) => targetRel.startsWith(`${m}/`))) {
          violations.push(`${rel} -> business module "${targetRel}"`);
        }
      }
    }

    expect(violations).toEqual([]);
  });
});
