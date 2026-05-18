# Documentation Detection Rules

## How to Detect What Needs Documentation

### Prototype Detection

**Question:** Is this a real prototype or just a wrapper/example?

#### Real Prototype (Needs Full Docs)
```
✅ Line count > 200
✅ Has complex computed properties
✅ Has methods with business logic
✅ Imports multiple shared components (>3)
✅ Has state management (state.js)
✅ Has API calls or data fetching
```

**Examples:**
- `PowerDialer.vue` - 2000+ lines, campaign management
- `BreakoutRooms.vue` - Drag-drop logic, room management
- `AnalyticsView.vue` - Charts, filters, data display

#### Simple Wrapper (Skip or Minimal Docs)
```
❌ Line count < 100
❌ Just configures environment with props
❌ No complex logic
❌ No methods or computed
❌ Just passes data to environment
```

**Examples:**
- `DirectMessagesInDPM.vue` - 68 lines, just `<MeetingsApp :leftSidebar="...">`
- `AiAgentsEnvTest.vue` - Testing/example file
- Simple environment configuration files

#### Decision Tree
```
Is file in src/prototypes/*.vue?
├─ YES
│  ├─ Line count > 200?
│  │  └─ YES → CREATE_FULL_DOCS
│  ├─ Has computed/methods?
│  │  └─ YES → CREATE_FULL_DOCS
│  ├─ Imports from src/shared (>3)?
│  │  └─ YES → CREATE_FULL_DOCS
│  └─ Otherwise
│     └─ SKIP_OR_MINIMAL (just a wrapper)
└─ NO → Check other rules
```

---

### Environment Detection

**Question:** Were environment files significantly modified?

#### Significant Changes (Update Env Docs)
```
✅ Total lines changed > 100
✅ Multiple files modified (>2)
✅ New props or slots added
✅ Sidebar/navigation changed
✅ Component structure changed
```

**Examples:**
- MeetingsApp sidebar components: Chat, Participants, Ai
- DpAdmin sidebar data changes
- Environment wrapper changes

#### Minor Changes (Skip)
```
❌ Line changes < 50
❌ Only 1 file touched
❌ Just bug fixes
❌ Style changes only
```

#### Decision Tree
```
Files in src/environments/**/*.vue modified?
├─ YES
│  ├─ Total lines changed > 100?
│  │  └─ YES → UPDATE_ENVIRONMENT_DOCS
│  ├─ Multiple files (>2)?
│  │  └─ YES → UPDATE_ENVIRONMENT_DOCS
│  ├─ Props/slots changed?
│  │  └─ YES → UPDATE_ENVIRONMENT_DOCS
│  └─ Otherwise
│     └─ SKIP (minor changes)
└─ NO → Check other rules
```

**Which environment to update:**
```
src/environments/dpadmin/**        → docs/environments/dpadmin.md
src/environments/MeetingsApp/**    → docs/environments/meetings-app.md
src/environments/ReferenceApp/**   → docs/environments/reference-app.md
src/environments/AiAgents/**       → docs/environments/ai-agents.md
```

---

### Shared Component Detection

**Question:** Were shared components' APIs changed?

#### Breaking/Important Changes (Update Docs)
```
✅ Props added/removed/changed
✅ Events added/removed/changed
✅ Slots added/removed/changed
✅ Breaking behavior changes
✅ New features added
```

**Examples:**
- GraphComponent: Added `dataSource` prop
- Table: Added new sorting feature
- Callbar: Changed event signature

#### Internal Changes (Skip)
```
❌ Only internal refactoring
❌ Bug fixes (no API change)
❌ Style tweaks
❌ Performance optimization (same API)
```

#### Decision Tree
```
Files in src/shared/**/*.vue modified?
├─ YES
│  ├─ defineProps changed?
│  │  └─ YES → UPDATE_COMPONENT_DOCS
│  ├─ defineEmits changed?
│  │  └─ YES → UPDATE_COMPONENT_DOCS
│  ├─ Slots added/removed?
│  │  └─ YES → UPDATE_COMPONENT_DOCS
│  └─ Otherwise
│     └─ SKIP (internal changes)
└─ NO → Done
```

**Which docs to update:**
```
src/shared/graphcomponent/**       → docs/shared/graphs.md
src/shared/ScrollableTable.vue     → docs/shared/tables.md
src/shared/TableFixedColumns.vue   → docs/shared/tables.md
src/prototypes/callbar/**          → docs/shared/callbar.md
src/shared/BreakooutroomTimer.vue  → docs/shared/breakout-rooms.md
```

---

## Complete Algorithm

```javascript
function detectDocumentationNeeds(changedFiles) {
  const needs = {
    prototypeDocs: [],
    environmentDocs: [],
    componentDocs: []
  };

  for (file of changedFiles) {
    // 1. Check if prototype
    if (file.startsWith('src/prototypes/') && file.endsWith('.vue')) {
      const analysis = analyzePrototype(file);

      if (analysis.isRealPrototype) {
        needs.prototypeDocs.push({
          file: file,
          docPath: `docs/prototypes/${analysis.name}.md`,
          reason: analysis.reason
        });
      }
    }

    // 2. Check if environment
    if (file.startsWith('src/environments/')) {
      const envName = file.split('/')[2]; // e.g., 'MeetingsApp'
      const changes = analyzeEnvironmentChanges(envName, changedFiles);

      if (changes.significant) {
        needs.environmentDocs.push({
          environment: envName,
          docPath: `docs/environments/${envName.toLowerCase()}.md`,
          filesChanged: changes.files,
          linesChanged: changes.lines
        });
      }
    }

    // 3. Check if shared component
    if (file.startsWith('src/shared/') && file.endsWith('.vue')) {
      const apiChanges = analyzeComponentAPI(file);

      if (apiChanges.hasChanges) {
        needs.componentDocs.push({
          component: apiChanges.name,
          docPath: apiChanges.docPath,
          changes: apiChanges.details
        });
      }
    }
  }

  return needs;
}

function analyzePrototype(filePath) {
  const content = readFile(filePath);
  const lines = content.split('\n').length;
  const name = path.basename(filePath, '.vue');

  // Check complexity indicators
  const hasComputed = /computed\(/.test(content);
  const hasMethods = /function\s+\w+\(|const\s+\w+\s*=\s*\(/.test(content);
  const importCount = (content.match(/import .* from/g) || []).length;
  const hasState = fs.existsSync(`src/prototypes/${name.toLowerCase()}/state.js`);

  const isComplex =
    lines > 200 ||
    (hasComputed && hasMethods) ||
    importCount > 5 ||
    hasState;

  return {
    name: name,
    isRealPrototype: isComplex,
    reason: isComplex
      ? `Complex prototype: ${lines} lines, ${importCount} imports`
      : `Simple wrapper: ${lines} lines, minimal logic`
  };
}

function analyzeEnvironmentChanges(envName, changedFiles) {
  const envFiles = changedFiles.filter(f =>
    f.startsWith(`src/environments/${envName}/`)
  );

  let totalLines = 0;
  for (file of envFiles) {
    const diff = gitDiff(file);
    totalLines += diff.additions + diff.deletions;
  }

  return {
    significant: totalLines > 100 || envFiles.length > 2,
    files: envFiles,
    lines: totalLines
  };
}

function analyzeComponentAPI(filePath) {
  const oldContent = gitShow('HEAD', filePath);
  const newContent = readFile(filePath);

  const oldProps = extractProps(oldContent);
  const newProps = extractProps(newContent);

  const propsChanged =
    !deepEqual(oldProps, newProps) ||
    oldProps.length !== newProps.length;

  return {
    hasChanges: propsChanged,
    name: path.basename(filePath, '.vue'),
    docPath: inferDocPath(filePath),
    details: {
      propsAdded: newProps.filter(p => !oldProps.includes(p)),
      propsRemoved: oldProps.filter(p => !newProps.includes(p))
    }
  };
}
```

---

## Real-World Example

**PR Changes:**
```
src/prototypes/DirectMessagesInDPM.vue              (+68)
src/prototypes/directmessagesindpm/state.js         (+121)
src/environments/MeetingsApp/MeetingsApp.vue        (+6)
src/environments/MeetingsApp/components/Sidebar.vue (+111)
src/environments/MeetingsApp/components/sidebar/Ai.vue          (+281)
src/environments/MeetingsApp/components/sidebar/Chat.vue        (+431)
src/environments/MeetingsApp/components/sidebar/Participants.vue (+572)
```

**Analysis:**

1. **DirectMessagesInDPM.vue** (68 lines)
   - Has state.js (+121 lines) → Suggests real prototype
   - But content is just `<MeetingsApp :leftSidebar="...">`
   - **Decision:** SKIP - it's a test/example using environment

2. **MeetingsApp environment** (1401 lines total)
   - 7 files modified
   - Major changes to sidebar components
   - **Decision:** UPDATE `docs/environments/meetings-app.md`

**Result:**
- ❌ Don't create `docs/prototypes/DirectMessagesInDPM.md`
- ✅ Update `docs/environments/meetings-app.md` with sidebar changes
