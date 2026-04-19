# Apphia Content Flow — MVC Diagrams (with code snippets)

End-to-end flow: **Admin (Angular)** → **API (.NET / EF Core)** → **Public Website (Angular)**.
Covers: list sections, edit in GrapesJS, route for approval (email), approver decision, publish, public render.

Each diagram uses **numbered steps (1️⃣ 2️⃣ 3️⃣…)** that match the code snippets underneath.

Legend:
- 🔵 **Browser / View** — Angular page/component
- 🟣 **Authorization** — `[Authorize]` + `[Control(...)]` RBAC check
- 🔴 **Controller** — `*Controller.cs`
- 🟢 **Service** — `*Service.cs`
- 🟠 **DAL / EF Core** — `DatabaseContext` (`DbSet<T>`)
- 🔴 **Database** — SQL Server
- 💜 **Email / External** — `ApiService.Send()` → external notification API

---

## 🟦 Flow 1 — LIST SECTIONS (Admin opens Section Formatting page)

```mermaid
flowchart TD
    A["🌐 BROWSER<br/>User clicks 'Section Formatting' tab"]:::browser
    A -->|"1️⃣ HTTP GET<br/>/tabs/system-setup/section-formatting"| B

    B{"🔒 TabsGuard<br/>2️⃣ parent-auth.guard.ts:60<br/>GET Common/Authorize"}:::auth
    B -->|❌ No Access| X["🚫 Redirect /login"]:::denied
    B -->|✅ Has Access| C

    C["📄 section-formatting.component.ts<br/>3️⃣ page = key: 'SectionFormatting'<br/>renders TableComponent"]:::view
    C --> D["📄 table.component.ts<br/>4️⃣ handleRead() line 381"]:::view
    D -->|"5️⃣ GET SectionFormatting/Read<br/>?isActive=1&pageNumber=1&pageSize=10"| E

    E{"🔒 Authorize + Control<br/>6️⃣ AccessType.Read,<br/>Policies.SectionFormatting"}:::auth
    E -->|❌| Y["🚫 403 Access Denied"]:::denied
    E -->|✅| F

    F["🎯 CONTROLLER<br/>7️⃣ SectionFormattingController.cs:47<br/>Read(isActive,page,size,filter,sort)"]:::ctrl
    F -->|"_sectionFormattingService.Read(...)"| G
    G -->|"List&lt;ReadViewModel&gt;"| F
    F -->|"JSON list + totalCount"| D

    G["⚙️ SERVICE<br/>8️⃣ SectionFormattingService.cs:29<br/>Read() → LINQ + latest Version JOIN"]:::svc
    G -->|"_context.SectionFormattings<br/>.Where(IsActive == 1)"| H

    H["💾 EF CORE / DAL<br/>9️⃣ DatabaseContext.cs<br/>DbSet&lt;SectionFormatting&gt;<br/>+ DbSet&lt;SectionFormattingVersion&gt;"]:::dal
    H -->|"SELECT ... WHERE IsActive=1"| I[("🗄️ SQL SERVER<br/>SectionFormattings<br/>SectionFormattingVersions")]:::db
    I --> H

    D -->|"🔟 render Kendo grid rows"| J["📄 VIEW<br/>table.component.html<br/>Name · Tab · ApprovalStatus · Actions"]:::view

    classDef browser fill:#4a90e2,stroke:#2e5f9f,color:#fff
    classDef view fill:#5dade2,stroke:#2874a6,color:#fff
    classDef auth fill:#8e44ad,stroke:#6c3483,color:#fff
    classDef denied fill:#e74c3c,stroke:#922b21,color:#fff
    classDef ctrl fill:#e67e22,stroke:#b9770e,color:#fff
    classDef svc fill:#27ae60,stroke:#1e8449,color:#fff
    classDef dal fill:#f39c12,stroke:#9a7d0a,color:#000
    classDef db fill:#c0392b,stroke:#7b241c,color:#fff
```

### 📜 Code at each step

**2️⃣ `src/app/guards/parent-auth.guard.ts:60-103`** — TabsGuard
```typescript
export const TabsGuard: CanActivateFn = (route, state) => {
    const http = inject(HttpClient);
    const router = inject(Router);
    // ...
    return http.get(`${Environment.apiUrl}Common/Authorize`, { withCredentials: true }).pipe(
        map((response: any) => {
            const isValid = response.success === true && (!isFirstTime ? data : true);
            if (isValid) { /* start idle watcher */ return true; }
            return router.parseUrl("/login");
        }),
        catchError((err) => of(router.parseUrl("/login"))),
    );
};
```

**4️⃣5️⃣ `src/app/components/table/table.component.ts:381-415`** — `handleRead()`
```typescript
handleRead() {
    this.isLoading = true;
    const url = `${Environment.apiUrl + this.page["key"]}/Read`;
    const params = new HttpParams()
        .set("isActive", this.isRestore ? 0 : 1)
        .set("pageNumber", this.pageNumber)
        .set("pageSize", this.pageSize)
        .set("filter", this.filterQuery)
        .set("sort", this.sortQuery.map(q => `${q.column} ${q.direction}`).join(", "));

    this.http.get(url, { params, withCredentials: true })
        .subscribe({
            next: (res: any) => {
                this.contents = res["content"];
                this.totalItems = this.contents[0]?.totalCount ?? 0;
            },
        });
}
```

**6️⃣7️⃣ `Controllers/SystemSetup/SectionFormattingController.cs:44-55`**
```csharp
[Authorize]
[Control(AccessType.Read, Policies.SectionFormatting)]
[HttpGet("Read")]
public async Task<IActionResult> Read(
    [FromQuery] int isActive, [FromQuery] int pageNumber,
    [FromQuery] int pageSize, [FromQuery] string? filter, [FromQuery] string? sort) {
    var result = await _sectionFormattingService.Read(isActive, pageNumber, pageSize, filter, sort);
    int? totalCount = result.Count > 0 ? result[0].TotalCount : 0;
    return StatusCode(200, _requestStatusHelper.response(200, true, "Success", result, totalCount));
}
```

**8️⃣9️⃣ `Repository/Service/SystemSetup/SectionFormattingService.cs:29-54`**
```csharp
public async Task<List<SectionFormattingReadViewModel>> Read(
    int isActive, int pagenumber, int pagesize, string? filter, string? sort) {
    var query = _context.SectionFormattings.Where(s => s.IsActive == (isActive == 1));
    if (!string.IsNullOrEmpty(filter))
        query = query.Where(s => s.Name!.Contains(filter) || s.Tab!.Contains(filter));

    var totalCount = await query.CountAsync();
    var items = await query.OrderBy(s => s.TabOrder)
        .Skip((pagenumber - 1) * pagesize).Take(pagesize).ToListAsync();

    return items.Select(s => {
        var latestVersion = _context.SectionFormattingVersions
            .Where(v => v.SectionFormattingId == s.Id && v.IsActive == true)
            .OrderByDescending(v => v.CreatedDate).FirstOrDefault();
        return new SectionFormattingReadViewModel {
            Id = s.Id, Section = s.Tab ?? "", Description = s.Name ?? "",
            ApprovalStatus = latestVersion?.ApprovalStatus ??
                (s.IsOnWorkflow == true ? "For Review/Approval" : "Saved"),
            TotalCount = totalCount, /* ... */
        };
    }).ToList();
}
```

---

## 🟦 Flow 2 — EDIT SECTION IN GRAPESJS (save draft)

```mermaid
flowchart TD
    A["🌐 BROWSER<br/>User clicks 'Update Page' on a section"]:::browser
    A -->|"1️⃣ HTTP GET<br/>/grapesjs/:PageId"| B

    B{"🔒 TabsGuard"}:::auth
    B -->|✅| C

    C["📄 grapesjs.component.ts:71<br/>2️⃣ ngOnInit()<br/>→ pageExists(pageId)"]:::view
    C -->|"3️⃣ GET SectionFormatting/<br/>ReadIndividual/{pageId}/true"| D1

    D1["🎯 SectionFormattingController.cs:59<br/>4️⃣ ReadIndividual(id, isActive)"]:::ctrl
    D1 --> S1["⚙️ Service.ReadSF(id)"]:::svc
    S1 --> DAL1["💾 DbSet&lt;SectionFormatting&gt;"]:::dal
    DAL1 --> DB[("🗄️ SQL")]:::db
    S1 -->|"page entity"| D1
    D1 --> C

    C -->|"5️⃣ editor.load<br/>GET SectionFormatting/<br/>ReadGrapesJS/{pageId}"| D2

    D2["🎯 SectionFormattingController.cs:73<br/>6️⃣ ReadGrapesJS(id)"]:::ctrl
    D2 --> S2["⚙️ Service.ReadGrapesJS:62<br/>FindAsync(id) → main row<br/>return {Html,Css,Js,Data}"]:::svc
    S2 --> DAL2["💾 DbSet&lt;SectionFormatting&gt;<br/>(main row lang, hindi Versions)"]:::dal
    DAL2 --> DB2[("🗄️ SectionFormattings")]:::db
    S2 -->|"GrapesJSViewModel"| D2
    D2 -->|"7️⃣ storageManager.onLoad()<br/>grapesjs.utils.ts:16"| C

    C --> E["🖌️ User edits blocks<br/>drag, text, upload images"]:::view
    E -->|"POST Upload/Create<br/>multipart/form-data"| UP["🎯 UploadController<br/>saves to wwwroot"]:::ctrl
    UP --> E

    E -->|"8️⃣ User clicks 💾 Save<br/>command: 'custom-save'<br/>grapesjs.component.ts:348"| F

    F["📄 grapesjs.utils.ts:23<br/>9️⃣ onStore(data, editor)<br/>builds {Html,Css,Js,Data}"]:::view
    F -->|"🔟 POST SectionFormatting/<br/>UpdateGrapesJS/{id}/{userId}"| G

    G{"🔒 Authorize + Control<br/>AccessType.Update"}:::auth
    G -->|✅| H

    H["🎯 CONTROLLER<br/>1️⃣1️⃣ SectionFormattingController.cs:122<br/>UpdateGrapesJS(body, id, userId)"]:::ctrl
    H --> I["⚙️ SERVICE<br/>1️⃣2️⃣ SectionFormattingService.cs:100<br/>UpdateGrapesJS()"]:::svc
    I -->|"UPDATE main row<br/>Html/Css/Js/Data<br/>HasContentChanges=true"| J
    I -->|"deactivate prev versions<br/>INSERT new Version<br/>ApprovalStatus='Saved'"| J
    I -.audit log.-> AU["📝 SectionFormattingAudit<br/>Action='Update GrapesJS'"]:::dal

    J["💾 EF CORE<br/>SaveChangesAsync()"]:::dal
    J --> K[("🗄️ SQL SERVER<br/>SectionFormattings ⇦ UPDATED<br/>SectionFormattingVersions ⇦ INSERT<br/>status='Saved'")]:::db

    K --> L["✅ Draft Saved<br/>alert: 'Page saved successfully!'<br/>status column shows 'Saved'"]:::success

    classDef browser fill:#4a90e2,stroke:#2e5f9f,color:#fff
    classDef view fill:#5dade2,stroke:#2874a6,color:#fff
    classDef auth fill:#8e44ad,stroke:#6c3483,color:#fff
    classDef ctrl fill:#e67e22,stroke:#b9770e,color:#fff
    classDef svc fill:#27ae60,stroke:#1e8449,color:#fff
    classDef dal fill:#f39c12,stroke:#9a7d0a,color:#000
    classDef db fill:#c0392b,stroke:#7b241c,color:#fff
    classDef success fill:#16a085,stroke:#117a65,color:#fff
```

### 📜 Code at each step

**2️⃣3️⃣ `src/app/features/grapesjs/grapesjs.component.ts:71, 478-496`**
```typescript
async ngOnInit() {
    const pageId = this.route.snapshot.paramMap.get("PageId");
    const user = this.extract.getShared(localStorage.getItem("shared"));
    const userId = user[0];
    // ... init GrapesJS ...
    await this.pageExists(pageId);
}

async pageExists(pageId: string | null) {
    const res = await fetch(`${Environment.apiUrl}SectionFormatting/ReadIndividual/${pageId}/true`, {
        method: "GET",
        credentials: "include",
        headers: { Accept: "application/json" },
    });
    const json = await res.json();
    if (json.status === 404) this.authService.handleError(json, false, true);
    this.grapesjs = json;
}
```

**5️⃣6️⃣7️⃣ `src/app/features/grapesjs/grapesjs.utils.ts:4-53`** — storageManager config
```typescript
export const storageManager = (pageId, userId, state) => ({
    type: "remote",
    autosave: false,
    options: {
        remote: {
            credentials: "include",
            contentTypeJson: true,
            urlLoad:  `${Environment.apiUrl}SectionFormatting/ReadGrapesJS/${pageId}`,
            urlStore: `${Environment.apiUrl}SectionFormatting/UpdateGrapesJS/${pageId}/${userId}`,
            onLoad: (result) => {
                return result.content.data !== null ? JSON.parse(result.content.data) : {};
            },
            onStore: (data, editor) => {
                const mainComponent = editor.Pages.getMain().getMainComponent();
                const childrenHtml = mainComponent.components()
                    .map(c => c.toHTML()).join("");
                const filteredCss = editor.getCss({ component: mainComponent })
                    ?.replace(/\*\s*\{[^}]*\}/g, "")
                    .replace(/html\s*\{[^}]*\}/g, "")
                    .replace(/body\s*\{[^}]*\}/g, "") /* etc */;
                return {
                    Html: childrenHtml,
                    Css:  filteredCss,
                    Js:   editor.getJs(),
                    Data: JSON.stringify(data),
                };
            },
        },
    },
});
```

**8️⃣ `src/app/features/grapesjs/grapesjs.component.ts:340-361`** — Save button command
```typescript
this.editor.Panels.addButton("options", [{
    id: "save-project",
    className: "fa fa-save",
    command: "custom-save",
    attributes: { title: "Save Project" },
}]);

this.editor.Commands.add("custom-save", {
    async run(editor: Editor) {
        try {
            const res = await Promise.resolve(editor.store());  // triggers onStore → POST
            if (res?.status === "error") throw new Error("Save returned error");
            alert("Page saved successfully!");
        } catch {
            alert("Error saving page. Page is deleted.");
            history.back();
        }
    },
});
```

**1️⃣1️⃣ `Controllers/SystemSetup/SectionFormattingController.cs:120-134`**
```csharp
[Authorize]
[Control(AccessType.Update, Policies.SectionFormatting)]
[HttpPost("UpdateGrapesJS/{id}/{userId}")]
public async Task<IActionResult> UpdateGrapesJS(
    [FromBody] SectionFormattingGrapesJSViewModel model, int id, int userId) {
    var result = await _sectionFormattingService.UpdateGrapesJS(model, id, userId);
    await _auditService.CreateLog(new SectionFormattingAudit {
        Action = "Update GrapesJS",
        Details = "Updated GrapesJS content for section formatting ID: " + id
    }, HttpContext.User);
    return StatusCode(200, _requestStatusHelper.response(200, true,
        "GrapesJS content updated successfully", result, null));
}
```

**1️⃣2️⃣ `Repository/Service/SystemSetup/SectionFormattingService.cs:100-128`**
```csharp
public async Task<bool> UpdateGrapesJS(SectionFormattingGrapesJSViewModel model, int id, int userId) {
    var entity = await _context.SectionFormattings.FindAsync(id);
    if (entity == null) throw new NotFoundResource();

    entity.Html = model.Html; entity.Css = model.Css; entity.Js = model.Js; entity.Data = model.Data;
    entity.HasContentChanges = true;
    entity.UpdatedByUserId = userId; entity.UpdatedDate = DateTime.Now;
    entity.IsOnWorkflow = false;

    // Deactivate any previous versions so the new "Saved" version becomes the latest
    var previousVersions = await _context.SectionFormattingVersions
        .Where(v => v.SectionFormattingId == id && v.IsActive == true).ToListAsync();
    foreach (var v in previousVersions) v.IsActive = false;

    // Create a new version snapshot with "Saved" status
    _context.SectionFormattingVersions.Add(new SectionFormattingVersion {
        SectionFormattingId = id,
        Html = model.Html, Css = model.Css, Js = model.Js, Data = model.Data,
        ApprovalStatus = "Saved",
        IsActive = true,
        CreatedByUserId = userId,
        CreatedDate = DateTime.Now
    });

    await _context.SaveChangesAsync();
    return true;
}
```

---

## 🟦 Flow 3 — ROUTE TO APPROVAL WORKFLOW (email dispatch 📧)

```mermaid
flowchart TD
    A["🌐 BROWSER<br/>1️⃣ User clicks ⇒ 'Route' in row actions"]:::browser
    A --> B["📄 table.component.ts<br/>2️⃣ openRouteModalWith(row)"]:::view
    B --> C["📄 route-to-workflow-modal.component.ts:41<br/>3️⃣ loadWorkflows()<br/>GET Workflow/Read"]:::view
    C -->|"user picks workflow"| C2["4️⃣ send() emits:<br/>{ send:true, workflowId, content }"]:::view
    C2 --> D["📄 table.component.ts:458<br/>5️⃣ callModuleAction(content,'Route',workflowId)"]:::view
    D -->|"6️⃣ POST SectionFormatting/<br/>Route/{id}/{workflowId}/{userId}"| E

    E{"🔒 Authorize"}:::auth
    E -->|✅| F

    F["🎯 CONTROLLER<br/>7️⃣ SectionFormattingController.cs:168<br/>Route(id, workflowId, userId)"]:::ctrl
    F --> G["⚙️ SERVICE<br/>8️⃣ SectionFormattingService.cs:148<br/>Route()"]:::svc

    G --> G1["9️⃣ INSERT SectionFormattingVersion<br/>ApprovalStatus='For Review/Approval'"]:::svc
    G1 --> G2["🔟 INSERT SectionFormattingVersionWorkflow<br/>+ COPY WorkflowApprovers →<br/>VersionWorkflowApprovers (Pending)"]:::svc
    G2 --> G3["1️⃣1️⃣ INSERT Approval token rows<br/>Token=GUID<br/>ExpirationDate=+2 days"]:::svc
    G3 --> G4["1️⃣2️⃣ UPDATE SectionFormatting<br/>IsOnWorkflow=true"]:::svc

    G4 --> DAL["💾 EF CORE<br/>SaveChangesAsync()"]:::dal
    DAL --> DB[("🗄️ SQL SERVER<br/>Versions · VersionWorkflow<br/>VersionWorkflowApprovers · Approvals")]:::db

    G4 -->|"ApprovalType check"| DEC{"1️⃣3️⃣ Serial or<br/>Parallel?"}:::auth
    DEC -->|Serial| M1["📧 Email FIRST approver only<br/>(ApprovalOrder == 1)"]:::email
    DEC -->|Parallel| M2["📧 Email ALL approvers"]:::email

    M1 --> API["💜 1️⃣4️⃣ ApiService.cs:92<br/>Send(recipient, 'approval-remind', body)"]:::email
    M2 --> API
    API -->|"NotificationSendEmail:42<br/>POST {baseUrl}/Email/SaveOutboxNotification"| EXT[("✉️ External<br/>Notification Service<br/>ClientId='SSCGI_WEBSITE'")]:::email

    EXT --> MAIL["📬 Approver Inbox<br/>Link: /Approval/{token}"]:::email

    F -->|"200 OK"| D
    D --> R["📄 handleRead() refresh<br/>status = 'For Review/Approval'"]:::success

    classDef browser fill:#4a90e2,stroke:#2e5f9f,color:#fff
    classDef view fill:#5dade2,stroke:#2874a6,color:#fff
    classDef auth fill:#8e44ad,stroke:#6c3483,color:#fff
    classDef ctrl fill:#e67e22,stroke:#b9770e,color:#fff
    classDef svc fill:#27ae60,stroke:#1e8449,color:#fff
    classDef dal fill:#f39c12,stroke:#9a7d0a,color:#000
    classDef db fill:#c0392b,stroke:#7b241c,color:#fff
    classDef email fill:#9b59b6,stroke:#6c3483,color:#fff
    classDef success fill:#16a085,stroke:#117a65,color:#fff
```

### 📜 Code at each step

**3️⃣ `src/app/components/route-to-workflow-modal/route-to-workflow-modal.component.ts:41-70`**
```typescript
loadWorkflows(): void {
    this.loadingWorkflows = true;
    const url = `${Environment.apiUrl}Workflow/Read`;
    const params = new HttpParams()
        .set("isActive", "1").set("pageNumber", "1").set("pageSize", "100")
        .set("filter", "").set("sort", "");

    this.http.get(url, { params, withCredentials: true })
        .pipe(map((res: any) => Array.isArray(res?.content) ? res.content : []))
        .subscribe({
            next: (list) => {
                this.workflows = list.filter(item => item.id !== undefined);
            },
        });
}
```

**4️⃣ `route-to-workflow-modal.component.ts:110-117`** — emit selection
```typescript
send(): void {
    if (this.selectedWorkflowId == null) return;
    this.closeRouteModal.emit({
        send: true,
        workflowId: this.selectedWorkflowId,
        content: this.content,
    });
}
```

**5️⃣6️⃣ `src/app/components/table/table.component.ts:458-491`** — callModuleAction
```typescript
private callModuleAction(content, action: string, workflowId?: number): void {
    const moduleKey = this.page["key"];
    const id = content?.["id"];
    const userId = this.extract.getUserId();
    if (!moduleKey || id == null || userId == null) return;

    const url = action === "Route" && workflowId != null
        ? `${Environment.apiUrl}${moduleKey}/Route/${id}/${workflowId}/${userId}`
        : `${Environment.apiUrl}${moduleKey}/${action}/${id}/${userId}`;

    this.http.post(url, {}, { withCredentials: true })
        .subscribe({
            next: () => {
                this.handleRead();
                if (action === "Route")   this.toastr.success("Successfully Routed");
                if (action === "Recall")  this.toastr.success("Successfully Recalled");
                if (action === "Remind")  this.toastr.success("Successfully Reminded");
                if (action === "Publish") this.toastr.success("Successfully Posted");
            },
        });
}
```

**7️⃣ `Controllers/SystemSetup/SectionFormattingController.cs:168-181`**
```csharp
[Authorize]
[HttpPost("Route/{id}/{workflowId}/{userId}")]
public async Task<IActionResult> Route(int id, int workflowId, int userId) {
    var result = await _sectionFormattingService.Route(id, workflowId, userId);
    await _auditService.CreateLog(new SectionFormattingAudit {
        Action = "Route",
        Details = "Routed section formatting ID: " + id + " to workflow ID: " + workflowId
    }, HttpContext.User);
    return StatusCode(200, _requestStatusHelper.response(200, true, "Routed successfully", result, null));
}
```

**8️⃣9️⃣🔟1️⃣1️⃣1️⃣2️⃣1️⃣3️⃣1️⃣4️⃣ `Repository/Service/SystemSetup/SectionFormattingService.cs:148-243`** — Route
```csharp
public async Task<int> Route(int id, int workflowId, int userId) {
    var entity   = await _context.SectionFormattings.FindAsync(id);
    var workflow = await _context.Workflows.FindAsync(workflowId);

    // 1. Version snapshot of current content
    var version = new SectionFormattingVersion {
        SectionFormattingId = id,
        Html = entity.Html, Css = entity.Css, Js = entity.Js, Data = entity.Data,
        ApprovalStatus = "For Review/Approval",
        IsActive = true, CreatedByUserId = userId, CreatedDate = DateTime.Now
    };
    _context.SectionFormattingVersions.Add(version);
    await _context.SaveChangesAsync();

    // 2. Link version → workflow template
    var versionWorkflow = new SectionFormattingVersionWorkflow {
        SectionFormattingVersionId = version.Id,
        WorkflowId = workflowId, IsActive = true, /* ... */
    };
    _context.SectionFormattingVersionWorkflows.Add(versionWorkflow);
    await _context.SaveChangesAsync();

    // 3. Copy workflow approvers → version approvers (status='Pending')
    var approvers = await _context.WorkflowApprovers
        .Where(a => a.WorkflowId == workflowId && a.IsActive == true)
        .OrderBy(a => a.ApprovalOrder).ToListAsync();

    var versionApproverIds = new List<SectionFormattingVersionWorkflowApprover>();
    foreach (var approver in approvers) {
        var va = new SectionFormattingVersionWorkflowApprover {
            SectionFormattingVersionWorkflowId = versionWorkflow.Id,
            ApproverName = approver.ApproverName,
            EmailAddress = approver.EmailAddress,
            ApprovalOrder = approver.ApprovalOrder,
            ApprovalStatus = "Pending",
            IsActive = true, /* ... */
        };
        _context.SectionFormattingVersionWorkflowApprovers.Add(va);
        versionApproverIds.Add(va);
    }
    await _context.SaveChangesAsync();

    // 4. Mark section as on workflow
    entity.IsOnWorkflow = true;
    await _context.SaveChangesAsync();

    // 5. Create approval tokens + email approvers
    var approvalBaseUrl = _configuration["FrontEndDomains:Email"] ?? "http://localhost:4201/Approval/";

    var approversToNotify = workflow.ApprovalType == "Serial"
        ? versionApproverIds.OrderBy(a => a.ApprovalOrder).Take(1).ToList()
        : versionApproverIds;

    foreach (var vwa in approversToNotify) {
        var approval = new Approval {
            Module = "SectionFormatting",
            TransactionId = vwa.Id,
            IsActive = true, /* ... */
        };
        _context.Approvals.Add(approval);
        await _context.SaveChangesAsync();

        var approvalLink = $"{approvalBaseUrl}{approval.Token}";

        await _apiService.Send(vwa.EmailAddress!, "approval-remind", new[] {
            new { Name = "module",         Value = "Section Formatting" },
            new { Name = "page",           Value = entity.Name ?? "" },
            new { Name = "name",           Value = vwa.ApproverName ?? "" },
            new { Name = "email",          Value = vwa.EmailAddress ?? "" },
            new { Name = "expirationDate", Value = approval.ExpirationDate.ToString("MMMM dd, yyyy") },
            new { Name = "approvalLink",   Value = approvalLink }
        });
    }

    return version.Id;
}
```

**1️⃣4️⃣ `Repository/Service/ApiService.cs:92-105`** — Send
```csharp
public async Task<object> Send(string recipient, string templateCode, object body) {
    try {
        var serialize = JsonSerializer.Serialize(body);
        var notif = new RequestNotificationSendEmailVM {
            Recipient = recipient,
            TemplateCode = templateCode,
            ClientId = "SSCGI_WEBSITE",
            TemplateParameter = serialize
        };
        return await NotificationSendEmail(notif);
    } catch (Exception e) { return e.Message; }
}
// NotificationSendEmail:42 → fetches bearer token from ApiCommands table,
// then POSTs to {baseUrl}/Email/SaveOutboxNotification
```

---

## 🟦 Flow 4 — APPROVER CLICKS EMAIL LINK → APPROVE / REJECT

```mermaid
flowchart TD
    M["📬 Approver opens email<br/>1️⃣ clicks {approvalBaseUrl}/{token}"]:::email
    M -->|"GET /Approval/:token (public site)"| A

    A["🌐 PUBLIC WEBSITE<br/>2️⃣ approval.component.ts:79<br/>route.params → token<br/>→ fetchApprovalData()"]:::browser
    A -->|"3️⃣ GET api/Approval/{token}<br/>line 103"| B

    B["🎯 ApprovalController.cs:25<br/>4️⃣ Token(token)<br/>NO [Authorize] — token-guarded"]:::ctrl
    B --> C["⚙️ ApprovalService.cs:24<br/>5️⃣ GetToken(token)"]:::svc
    C --> C1["✔ SELECT Approval<br/>WHERE Token=t AND IsActive=true<br/>AND ExpirationDate > now"]:::svc
    C1 --> C2["✔ Load chain:<br/>VersionWorkflowApprover<br/>→ Workflow → Version → SectionFormatting<br/>returns {Html,Css,Js}"]:::svc
    C2 --> DAL1["💾 DbSets (4 tables)"]:::dal
    DAL1 --> DB[("🗄️ SQL")]:::db
    C2 -->|"ApprovalViewModel"| B
    B --> A

    A --> PREV["📄 6️⃣ applyContent() line 122<br/>sanitize HTML · scopeCss '#gjs-approval'<br/>inject <script> in ngAfterViewChecked:89"]:::view

    PREV --> DEC{"Approver decision"}:::auth

    DEC -->|"✅ Approve"| AP["7️⃣ POST Approval/{token}/Approve<br/>approval.component.ts:226"]:::browser
    DEC -->|"❌ Reject + reason"| RJ["8️⃣ POST Approval/{token}/Reject<br/>approval.component.ts:265"]:::browser

    AP --> APC["🎯 ApprovalController.cs:35<br/>9️⃣ Approve(token)"]:::ctrl
    RJ --> RJC["🎯 ApprovalController.cs:52<br/>🔟 Reject(token, reason)"]:::ctrl

    APC --> PROC["⚙️ ApprovalService.cs:75<br/>1️⃣1️⃣ ApprovalProcess()<br/>→ ProcessSectionFormatting():91"]:::svc
    RJC --> PROC

    PROC --> P1["1️⃣2️⃣ UPDATE VersionWorkflowApprover<br/>ApprovalStatus='Approved' or 'Disapproved'<br/>ApprovalDate=now"]:::svc
    P1 --> P2["1️⃣3️⃣ UPDATE Approval<br/>IsActive=false (deactivate token)"]:::svc

    P2 --> BR{"Approved vs Rejected"}:::auth

    BR -->|"Approved + more pending"| NEXT["⚙️ SectionFormattingService<br/>1️⃣4️⃣ Remind(id, userId, false):245<br/>→ INSERT new Approval token<br/>→ 📧 email NEXT approver<br/>template 'approval-remind'"]:::svc
    BR -->|"Approved + all done"| FULL["1️⃣5️⃣ UPDATE Version<br/>ApprovalStatus='Fully Approved'<br/>UPDATE SectionFormatting<br/>IsOnWorkflow=false<br/>📧 email all makers<br/>template 'approval-fully-approved'"]:::svc
    BR -->|"Rejected"| REJ["1️⃣6️⃣ UPDATE Version<br/>ApprovalStatus='Disapproved'<br/>UPDATE all pending approvers<br/>→ 'Disapproved'<br/>UPDATE SectionFormatting<br/>IsOnWorkflow=false<br/>📧 email all makers<br/>template 'approval-rejected'"]:::svc

    NEXT --> EMAIL["💜 ApiService.Send()<br/>→ external Notification Service"]:::email
    FULL --> EMAIL
    REJ --> EMAIL

    NEXT --> DAL2["💾 SaveChanges"]:::dal
    FULL --> DAL2
    REJ --> DAL2
    DAL2 --> DB2[("🗄️ SQL SERVER")]:::db

    EMAIL --> DONE["✅ Approver sees success modal<br/>'Content Request Approved' / 'Rejected'"]:::success

    classDef browser fill:#4a90e2,stroke:#2e5f9f,color:#fff
    classDef view fill:#5dade2,stroke:#2874a6,color:#fff
    classDef auth fill:#8e44ad,stroke:#6c3483,color:#fff
    classDef ctrl fill:#e67e22,stroke:#b9770e,color:#fff
    classDef svc fill:#27ae60,stroke:#1e8449,color:#fff
    classDef dal fill:#f39c12,stroke:#9a7d0a,color:#000
    classDef db fill:#c0392b,stroke:#7b241c,color:#fff
    classDef email fill:#9b59b6,stroke:#6c3483,color:#fff
    classDef success fill:#16a085,stroke:#117a65,color:#fff
```

### 📜 Code at each step

**2️⃣3️⃣ `src/app/features/approval/approval.component.ts:79-120`** (Public site)
```typescript
this.route.params.subscribe((params) => {
    this.token = params["token"] || null;
    if (this.token) this.fetchApprovalData();
    else this.router.navigate(["/error"]);
});

private fetchApprovalData(): void {
    if (!this.token) return;
    const url = `${Environment.apiUrl}Approval/${this.token}`;
    this.http.get<ApprovalModel>(url)
        .pipe(catchError(() => { this.router.navigate(["/error"]); return of(null); }))
        .subscribe((data) => {
            if (data) {
                this.approvalData = data.content ?? null;
                this.applyContent();
            }
        });
}
```

**4️⃣ `Controllers/Core/ApprovalController.cs:25-33`**
```csharp
[HttpGet("{token}")]
public async Task<IActionResult> Token(string token) {
    var result = await _approvalService.GetToken(token);
    return StatusCode(200, _requestStatusHelper.response(200, true, "Success", result, null));
}
```

**5️⃣ `Repository/Service/Core/ApprovalService.cs:24-73`** — GetToken
```csharp
public async Task<ApprovalViewModel> GetToken(string token) {
    var transaction = await _context.Approvals
        .FirstOrDefaultAsync(x => x.Token == token && x.IsActive == true);
    if (transaction == null)                       throw new NotFoundResource("Token Not Found");
    if (transaction.ExpirationDate < DateTime.Now) throw new NotFoundResource("Token Expired");

    if (transaction.Module == "SectionFormatting") {
        var currentVWA = await _context.SectionFormattingVersionWorkflowApprovers
            .Where(x => x.Id == transaction.TransactionId && x.ApprovalStatus == "Pending")
            .FirstOrDefaultAsync();
        var currentVW = await _context.SectionFormattingVersionWorkflows
            .Where(x => x.Id == currentVWA.SectionFormattingVersionWorkflowId).FirstOrDefaultAsync();
        var currentV  = await _context.SectionFormattingVersions
            .Where(x => x.Id == currentVW.SectionFormattingVersionId).FirstOrDefaultAsync();
        var current   = await _context.SectionFormattings
            .Where(x => x.Id == currentV.SectionFormattingId).FirstOrDefaultAsync();

        return new ApprovalViewModel {
            Token = transaction.Token, Module = transaction.Module,
            Title = current.Name, EmailAddress = currentVWA.EmailAddress,
            Content = new { Html = currentV.Html, Css = currentV.Css, Js = currentV.Js }
        };
    }
    /* ... */
}
```

**6️⃣ `src/app/features/approval/approval.component.ts:122-148`** — applyContent
```typescript
private applyContent(): void {
    const content = this.approvalData?.content as SectionFormattingContent;
    if (!content?.html) return;
    this.sectionFormattingHtml = this.sanitizer.bypassSecurityTrustHtml(content.html);
    this.sectionFormattingJs   = content.js ?? "";
    if (content.css && !this.sectionFormattingCssInjected) {
        const style = this.renderer.createElement("style");
        style.innerHTML = this.scopeCss(content.css, "#gjs-approval");
        this.renderer.appendChild(document.head, style);
    }
}

// ngAfterViewChecked:89 — inject JS after HTML mounted
ngAfterViewChecked(): void {
    if (this.sectionFormattingHtml && this.sectionFormattingJs && !this.sectionFormattingScriptLoaded) {
        const script = document.createElement("script");
        script.text = this.sectionFormattingJs;
        document.body.appendChild(script);
        this.sectionFormattingScriptLoaded = true;
    }
}
```

**7️⃣ `approval.component.ts:223-245`** — Approve
```typescript
onConfirmApprove(): void {
    if (this.isApproving || !this.token) return;
    this.isApproving = true;
    const url = `${Environment.apiUrl}Approval/${this.token}/Approve`;
    this.http.post(url, {}).subscribe((response: any) => {
        if (response !== null) {
            this.successMessage = "Content Request Approved";
            this.showSuccessModal = true;
        }
    });
}
```

**8️⃣ `approval.component.ts:261-283`** — Reject
```typescript
onSubmitReject(): void {
    if (this.rejectForm.valid && !this.isSubmitting && this.token) {
        const reason = this.rejectForm.get("reason")?.value;
        const url = `${Environment.apiUrl}Approval/${this.token}/Reject`;
        this.http.post(url, JSON.stringify(reason),
                { headers: { "Content-Type": "application/json" } })
            .subscribe((response: any) => {
                if (response !== null) {
                    this.successMessage = "Content Request Rejected";
                    this.showSuccessModal = true;
                }
            });
    }
}
```

**9️⃣🔟 `Controllers/Core/ApprovalController.cs:35-67`**
```csharp
[HttpPost("{token}/Approve")]
public async Task<IActionResult> Approve(string token) {
    var data = await _approvalService.GetToken(token);
    await _sectionFormattingAuditService.CreateLog(new SectionFormattingAudit {
        Action = "Approve", Details = $"{data.Title} | {data.EmailAddress}"
    }, User);
    var approval = new ApprovalProcessViewModel { IsApprove = true };
    var result = await _approvalService.ApprovalProcess(token, approval);
    return StatusCode(200, _requestStatusHelper.response(200, true, "Success", result, null));
}

[HttpPost("{token}/Reject")]
public async Task<IActionResult> Reject(string token, [FromBody] string reason) {
    var data = await _approvalService.GetToken(token);
    await _sectionFormattingAuditService.CreateLog(new SectionFormattingAudit {
        Action = "Reject", Details = $"{data.Title} | {data.EmailAddress} | {reason}"
    }, User);
    var approval = new ApprovalProcessViewModel { IsApprove = false, Reason = reason };
    var result = await _approvalService.ApprovalProcess(token, approval);
    return StatusCode(200, _requestStatusHelper.response(200, true, "Success", result, null));
}
```

**1️⃣1️⃣1️⃣2️⃣1️⃣3️⃣1️⃣4️⃣1️⃣5️⃣1️⃣6️⃣ `Repository/Service/Core/ApprovalService.cs:75-151`**
```csharp
public async Task<string> ApprovalProcess(string token, ApprovalProcessViewModel approval) {
    var transaction = await _context.Approvals.FirstOrDefaultAsync(x => x.Token == token);
    if (transaction == null)                       throw new NotFoundResource("Token Not Found");
    if (transaction.ExpirationDate < DateTime.Now) throw new NotFoundResource("Token Expired");

    // Deactivate this token
    transaction.IsActive = false;
    _context.Approvals.Update(transaction);

    if (transaction.Module == "SectionFormatting")
        return await ProcessSectionFormatting(transaction, approval);
    /* ... */
}

private async Task<string> ProcessSectionFormatting(Approval transaction, ApprovalProcessViewModel approval) {
    var currentVWA = await _context.SectionFormattingVersionWorkflowApprovers
        .Where(x => x.Id == transaction.TransactionId).FirstOrDefaultAsync();

    currentVWA.ApprovalStatus = approval.IsApprove ? "Approved" : "Disapproved";
    currentVWA.ApprovalDate = DateTime.Now;

    // ... walk VersionWorkflow → Version → SectionFormatting ...

    if (approval.IsApprove) {
        await _context.SaveChangesAsync();
        // Route to next approver OR mark "Fully Approved" if all done
        await _sectionFormattingService.Remind(current.Id, currentVWA.CreatedByUserId ?? 0, false);
    } else {
        currentV.ApprovalStatus = "Disapproved";
        var allVWA = await _context.SectionFormattingVersionWorkflowApprovers
            .Where(x => x.SectionFormattingVersionWorkflowId == currentVW.Id).ToListAsync();
        foreach (var a in allVWA.Where(x => x.ApprovalStatus == "Pending"))
            a.ApprovalStatus = "Disapproved";

        current.IsOnWorkflow = false;
        await _context.SaveChangesAsync();

        // Email all makers
        var makers = await _context.UserAccounts.Where(u => u.IsActive == true).ToListAsync();
        foreach (var maker in makers) {
            await _apiService.Send(maker.UserID!, "approval-rejected", new[] {
                new { Name = "module", Value = "Section Formatting" },
                new { Name = "page",   Value = current.Name! },
                new { Name = "name",   Value = currentVWA.ApproverName! },
                new { Name = "email",  Value = currentVWA.EmailAddress! }
            });
        }
    }
    return approval.IsApprove ? "Approved" : "Disapproved";
}
```

**1️⃣4️⃣1️⃣5️⃣ `Repository/Service/SystemSetup/SectionFormattingService.cs:245-331`** — Remind (next approver / fully approved)
```csharp
public async Task<string> Remind(int id, int userId, bool remind) {
    /* ... load entity, latestVersion, versionWorkflow ... */

    var pendingAll = await _context.SectionFormattingVersionWorkflowApprovers
        .Where(a => a.SectionFormattingVersionWorkflowId == versionWorkflow.Id
                 && a.ApprovalStatus == "Pending")
        .OrderBy(a => a.ApprovalOrder).ToListAsync();

    // Only the current order level
    var currentOrder = pendingAll.Any() ? pendingAll.Min(x => x.ApprovalOrder) : null;
    var approvers = currentOrder != null
        ? pendingAll.Where(x => x.ApprovalOrder == currentOrder).ToList()
        : new List<SectionFormattingVersionWorkflowApprover>();

    foreach (var approver in approvers) {
        // Reuse valid token or create new one
        var existingApproval = await _context.Approvals
            .Where(x => x.Module == "SectionFormatting" && x.TransactionId == approver.Id)
            .FirstOrDefaultAsync();

        if (existingApproval == null || existingApproval.ExpirationDate < DateTime.Now) {
            if (existingApproval != null) existingApproval.IsActive = false;
            existingApproval = new Approval { Module = "SectionFormatting",
                TransactionId = approver.Id, IsActive = true, /* ... */ };
            _context.Approvals.Add(existingApproval);
        }
        await _context.SaveChangesAsync();

        await _apiService.Send(approver.EmailAddress!, "approval-remind", new[] { /* params */ });
    }

    // No more pending → Fully Approved
    if (approvers.Count == 0) {
        latestVersion.ApprovalStatus = "Fully Approved";
        entity.IsOnWorkflow = false;
        await _context.SaveChangesAsync();

        var makers = await _context.UserAccounts.Where(u => u.IsActive == true).ToListAsync();
        foreach (var maker in makers) {
            await _apiService.Send(maker.UserID!, "approval-fully-approved", new[] {
                new { Name = "module", Value = "Section Formatting" },
                new { Name = "page",   Value = entity.Name ?? "" }
            });
        }
        return "Fully Approved";
    }
    return "Reminder sent";
}
```

---

## 🟦 Flow 5 — PUBLISH FULLY APPROVED CONTENT (go live)

```mermaid
flowchart TD
    A["🌐 BROWSER<br/>1️⃣ Maker clicks 'Publish' on row<br/>(status='Fully Approved')"]:::browser
    A --> B["📄 table.component.ts:508<br/>2️⃣ callPublish(content)<br/>→ callModuleAction(_, 'Publish')"]:::view
    B -->|"3️⃣ POST SectionFormatting/<br/>Publish/{id}/{userId}"| C

    C{"🔒 Authorize"}:::auth
    C -->|✅| D

    D["🎯 CONTROLLER<br/>4️⃣ SectionFormattingController.cs:209<br/>Publish(id, userId)"]:::ctrl
    D --> E["⚙️ SERVICE<br/>5️⃣ SectionFormattingService.cs:379<br/>Publish()"]:::svc

    E --> E1["6️⃣ SELECT latest Version<br/>WHERE ApprovalStatus='Fully Approved'<br/>AND IsActive=true"]:::svc
    E1 --> E2["7️⃣ UPDATE SectionFormatting<br/>Html = version.Html<br/>Css  = version.Css<br/>Js   = version.Js<br/>Data = version.Data<br/>HasContentChanges=false<br/>IsOnWorkflow=false"]:::svc
    E2 --> E3["8️⃣ UPDATE Version<br/>ApprovalStatus='Posted'"]:::svc

    E3 --> DAL["💾 EF CORE<br/>SaveChangesAsync"]:::dal
    DAL --> DB[("🗄️ SQL SERVER<br/>SectionFormattings · Versions")]:::db

    E3 -.audit.-> AU["📝 SectionFormattingAudit<br/>Action='Publish'"]:::dal

    D -->|"200 OK"| B
    B --> L["✅ Row status = 'Posted'<br/>Toast: 'Successfully Posted'<br/>🌐 content is now LIVE"]:::success

    classDef browser fill:#4a90e2,stroke:#2e5f9f,color:#fff
    classDef view fill:#5dade2,stroke:#2874a6,color:#fff
    classDef auth fill:#8e44ad,stroke:#6c3483,color:#fff
    classDef ctrl fill:#e67e22,stroke:#b9770e,color:#fff
    classDef svc fill:#27ae60,stroke:#1e8449,color:#fff
    classDef dal fill:#f39c12,stroke:#9a7d0a,color:#000
    classDef db fill:#c0392b,stroke:#7b241c,color:#fff
    classDef success fill:#16a085,stroke:#117a65,color:#fff
```

### 📜 Code at each step

**2️⃣3️⃣ `src/app/components/table/table.component.ts:508-510`**
```typescript
callPublish(content: Record<string, any>) {
    this.callModuleAction(content, "Publish");
}
// → POST `${moduleKey}/Publish/${id}/${userId}` (see Flow 3 callModuleAction)
```

**4️⃣ `Controllers/SystemSetup/SectionFormattingController.cs:209-222`**
```csharp
[Authorize]
[HttpPost("Publish/{id}/{userId}")]
public async Task<IActionResult> Publish(int id, int userId) {
    var result = await _sectionFormattingService.Publish(id, userId);
    await _auditService.CreateLog(new SectionFormattingAudit {
        Action = "Publish",
        Details = "Published section formatting ID: " + id
    }, HttpContext.User);
    return StatusCode(200, _requestStatusHelper.response(200, true, "Published successfully", result, null));
}
```

**5️⃣6️⃣7️⃣8️⃣ `Repository/Service/SystemSetup/SectionFormattingService.cs:379-402`**
```csharp
public async Task<string> Publish(int id, int userId) {
    var entity = await _context.SectionFormattings.FindAsync(id);
    if (entity == null) throw new NotFoundResource();

    // Get the latest approved version and apply its content
    var latestVersion = await _context.SectionFormattingVersions
        .Where(v => v.SectionFormattingId == id
                 && v.IsActive == true
                 && v.ApprovalStatus == "Fully Approved")
        .OrderByDescending(v => v.CreatedDate)
        .FirstOrDefaultAsync();

    if (latestVersion != null) {
        entity.Html = latestVersion.Html;
        entity.Css  = latestVersion.Css;
        entity.Js   = latestVersion.Js;
        entity.Data = latestVersion.Data;
        latestVersion.ApprovalStatus = "Posted";
    }

    entity.HasContentChanges = false;
    entity.IsOnWorkflow = false;
    await _context.SaveChangesAsync();
    return "Published";
}
```

---

## 🟦 Flow 6 — PUBLIC WEBSITE RENDERS POSTED CONTENT

```mermaid
flowchart TD
    A["🌐 VISITOR BROWSER<br/>1️⃣ opens apphia.com /"]:::browser
    A --> B["📄 app.routes.ts<br/>2️⃣ LandingComponent"]:::view
    B --> C["📄 landing.component.ts:30<br/>3️⃣ ngOnInit()"]:::view
    C -->|"4️⃣ contentService.readContent('/landing')"| D["📄 content.service.ts:14<br/>5️⃣ GET Environment.apiUrl +<br/>'SectionFormatting/Read/Website/landing'"]:::view

    D -->|"6️⃣ GET /api/sectionformatting/<br/>Read/Website/landing<br/>NO AUTH — public"| E

    E["🎯 CONTROLLER<br/>7️⃣ SectionFormattingController.cs:94<br/>ReadWebsite(page)<br/>PUBLIC endpoint (no [Authorize])"]:::ctrl
    E --> F["⚙️ SERVICE<br/>8️⃣ SectionFormattingService.cs:73<br/>ReadWebsite(page)"]:::svc

    F --> F1["9️⃣ SELECT SectionFormatting<br/>WHERE Tab=page AND IsActive=true"]:::svc
    F1 --> F2["🔟 SELECT latest Version<br/>WHERE ApprovalStatus='Posted'<br/>AND IsActive=true"]:::svc
    F2 --> DAL["💾 DbSet SectionFormattings<br/>+ SectionFormattingVersions"]:::dal
    DAL --> DB[("🗄️ SQL SERVER")]:::db

    F2 -->|"{Html, Css, Js}"| E
    E -->|"200 JSON content"| D
    D --> C

    C --> R1["📄 1️⃣1️⃣ sanitize HTML<br/>DomSanitizer.bypassSecurityTrustHtml"]:::view
    R1 --> R2["📄 1️⃣2️⃣ scopeCss() line 66<br/>prefix selectors with<br/>'#gjs-landing'"]:::view
    R2 --> R3["📄 1️⃣3️⃣ ngAfterViewChecked:135<br/>inject script tags<br/>execute GrapesJS JS"]:::view
    R3 --> RENDER["🎨 #gjs-landing container<br/>visitor sees live section"]:::success

    F1 -.if no Posted version.-> EMPTY["📄 'Coming Soon' placeholder<br/>landing.component.ts:33"]:::view

    classDef browser fill:#4a90e2,stroke:#2e5f9f,color:#fff
    classDef view fill:#5dade2,stroke:#2874a6,color:#fff
    classDef ctrl fill:#e67e22,stroke:#b9770e,color:#fff
    classDef svc fill:#27ae60,stroke:#1e8449,color:#fff
    classDef dal fill:#f39c12,stroke:#9a7d0a,color:#000
    classDef db fill:#c0392b,stroke:#7b241c,color:#fff
    classDef success fill:#16a085,stroke:#117a65,color:#fff
```

### 📜 Code at each step

**4️⃣5️⃣ `Apphia_Website_Public/src/app/services/content.service.ts:14-16`**
```typescript
@Injectable({ providedIn: "root" })
export class ContentService {
    constructor(private http: HttpClient) {}
    readContent(page: string): Observable<ContentItem> {
        return this.http.get<ContentItem>(
            `${Environment.apiUrl}SectionFormatting/Read/Website${page}`
        );
    }
}
```

**3️⃣1️⃣1️⃣1️⃣2️⃣ `Apphia_Website_Public/src/app/features/landing/landing.component.ts:30-64`**
```typescript
ngOnInit() {
    this.contentService.readContent('/landing').subscribe({
        next: (res) => {
            if (!res || !res['content'] || res['content'].html === null) {
                this.isWorkingInProgress = true;   // show "Coming Soon"
                return;
            }

            // 1️⃣1️⃣ sanitize HTML
            this.html = this.sanitizer.bypassSecurityTrustHtml(res['content'].html);
            this.js   = res['content'].js;

            // 1️⃣2️⃣ scope CSS to #gjs-landing
            const style = this.renderer.createElement('style');
            style.type  = 'text/css';
            style.innerHTML = this.scopeCss(res['content'].css, '#gjs-landing');
            this.renderer.appendChild(document.head, style);
        },
        error:    () => { this.isError = true; this.isLoading = false; },
        complete: () => this.isLoading = false,
    });
}
```

**7️⃣ `Controllers/SystemSetup/SectionFormattingController.cs:94-102`** — Public (no `[Authorize]`)
```csharp
[HttpGet("Read/Website/{page}")]
public async Task<IActionResult> ReadWebsite(string page) {
    var result = await _sectionFormattingService.ReadWebsite(page);
    return StatusCode(200, _requestStatusHelper.response(200, true, "Success", result, null));
}
```

**8️⃣9️⃣🔟 `Repository/Service/SystemSetup/SectionFormattingService.cs:73-89`**
```csharp
public async Task<SectionFormattingGrapesJSViewModel> ReadWebsite(string page) {
    var entity = await _context.SectionFormattings
        .FirstOrDefaultAsync(s => s.Tab == page && s.IsActive == true);
    if (entity == null) throw new NotFoundResource();

    // Only serve content that has been approved and published (Posted)
    var postedVersion = await _context.SectionFormattingVersions
        .Where(v => v.SectionFormattingId == entity.Id
                 && v.ApprovalStatus == "Posted"
                 && v.IsActive == true)
        .OrderByDescending(v => v.CreatedDate)
        .FirstOrDefaultAsync();

    if (postedVersion != null) {
        return new SectionFormattingGrapesJSViewModel {
            Html = postedVersion.Html,
            Css  = postedVersion.Css,
            Js   = postedVersion.Js
        };
    }

    // Nothing published yet — public site shows nothing
    return new SectionFormattingGrapesJSViewModel { Html = null, Css = null, Js = null };
}
```

---

## 📈 Status Lifecycle (quick reference)

```mermaid
stateDiagram-v2
    [*] --> Saved: UpdateGrapesJS
    Saved --> ForReviewApproval: Route(workflowId)<br/>📧 email approver
    ForReviewApproval --> ForReviewApproval: Approve → next approver<br/>📧 email next
    ForReviewApproval --> FullyApproved: last approver ✅<br/>📧 email makers
    ForReviewApproval --> Disapproved: any approver ❌<br/>📧 email makers
    ForReviewApproval --> Recalled: maker Recall
    Disapproved --> Saved: maker edits again
    Recalled --> Saved: maker edits again
    FullyApproved --> Posted: Publish<br/>→ public site shows it
    Posted --> Saved: new edit starts cycle
    Posted --> [*]
```

---

## 📂 Key Files (at a glance)

| Layer | File |
|-------|------|
| Admin editor | `src/app/features/grapesjs/grapesjs.component.ts` |
| Admin editor utils | `src/app/features/grapesjs/grapesjs.utils.ts` |
| Admin list/CRUD | `src/app/components/table/table.component.ts` |
| Admin approval modal | `src/app/components/approval-status-modal/approval-status-modal.component.ts` |
| Admin route modal | `src/app/components/route-to-workflow-modal/route-to-workflow-modal.component.ts` |
| Admin guard | `src/app/guards/parent-auth.guard.ts` |
| API controller (content) | `Controllers/SystemSetup/SectionFormattingController.cs` |
| API controller (approval) | `Controllers/Core/ApprovalController.cs` |
| API service (content) | `Repository/Service/SystemSetup/SectionFormattingService.cs` |
| API service (approval) | `Repository/Service/Core/ApprovalService.cs` |
| API email dispatcher | `Repository/Service/ApiService.cs` |
| EF Core context | `Repository/DatabaseContext.cs` |
| JWT / RBAC | `Repository/Configuration/Helper/JwtHelper.cs`, `Attribute Extender/ControlAttribute.cs` |
| Public landing | `Apphia_Website_Public/src/app/features/landing/landing.component.ts` |
| Public approval | `Apphia_Website_Public/src/app/features/approval/approval.component.ts` |
| Public service | `Apphia_Website_Public/src/app/services/content.service.ts` |
| Public env | `Apphia_Website_Public/src/environments/environment.ts` |
