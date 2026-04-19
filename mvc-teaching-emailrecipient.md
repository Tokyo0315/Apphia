# 📚 Basic MVC Teaching Guide — EmailRecipient

**Target audience:** Beginners na kailangan maintindihan ang MVC pattern gamit ang isang totoong feature ng Apphia.

**Feature:** `EmailRecipient` — simple CRUD page. Dalawang field lang (`email`, `segment`). Wala ka matatakot na workflow, approval, o file upload. Pinaka-malinis na halimbawa sa buong codebase.

---

## 🎯 Ano ang MVC?

**MVC = Model · View · Controller** — isang pattern para hatiin yung code ng web app sa **tatlong malinaw na responsibilidad**:

| Letra | Ano gawa | Saan sa Apphia |
|-------|----------|----------------|
| **M** odel | Hawak ng **data shape** (ano itsura ng isang record) | `EmailRecipient.cs` — class na may `email`, `segment` |
| **V** iew | Ang **nakikita ng user** sa screen | Angular component + HTML template |
| **C** ontroller | **Tagaulat** — receives HTTP requests, dispatches to logic | `EmailRecipientController.cs` |

### Apphia adds 2 extra layers na madalas may MVC real-world setup:

| Layer | Ano gawa |
|-------|----------|
| **Service** | Business logic — "ano gagawin mo sa data bago mo i-save" |
| **DAL** (EF Core) | Database Access Layer — nagsasalin ng C# code papunta SQL |

### Complete layer stack:

```
   🔵 View         ← User interaction (Angular)
       ↓ HTTP
   🔒 Guard/Auth   ← "Allowed ba?"
       ↓
   🟧 Controller   ← "Anong endpoint tinatawag?"
       ↓
   🟩 Service      ← "Anong business rule i-apply?"
       ↓
   🟨 DAL (EF)     ← "Anong SQL i-send?"
       ↓
   🟥 Database     ← The actual data
```

---

## 🎬 The Cast — kilalanin mo muna yung mga files

### Model (1 file)
**`Repository/Model/SystemSetup/EmailRecipient.cs`** — data shape
```csharp
public class EmailRecipient : BaseModel {
    [Required] public string email   { get; set; } = string.Empty;
    [Required] public string segment { get; set; } = string.Empty;
}
```
> `BaseModel` na-inherit = libreng `Id`, `IsActive`, `CreatedByUserId`, `CreatedDate`, `UpdatedByUserId`, `UpdatedDate`, `DeletedByUserId`, `DeletedDate`, `RestoredByUserId`, `RestoredDate`. **Lahat ng table sa Apphia** may ganitong shape.

### ViewModel (1 file)
**`Repository/ViewModel/SystemSetup/EmailRecipientViewModel.cs`** — DTO for API requests
```csharp
public class EmailRecipientViewModel {
    public string email   { get; set; } = string.Empty;
    public string segment { get; set; } = string.Empty;
}
```
> **Bakit separate sa Model?** Para yung frontend **hindi maglagay** ng `Id`, `IsActive`, `CreatedDate`, etc. sa request body — yun sa server lang dapat na-manage. **Security at separation of concerns**.

### Controller (1 file)
**`Controllers/SystemSetup/EmailRecipientController.cs`** — endpoints

### Service (1 file)
**`Repository/Service/SystemSetup/EmailRecipientService.cs`** — business logic

### View (1 file — Angular)
**`src/app/features/tabs/system-setup/email-recipient/email-recipient.component.ts`**
```typescript
@Component({
    selector: "app-email-recipient",
    standalone: true,
    imports: [TableComponent],
    templateUrl: "./email-recipient.component.html",
})
export class EmailRecipientComponent {
    page: Record<string, any> = { key: "EmailRecipient", label: "Email Recipient" };
}
```
> **3 lines lang!** Lahat ng CRUD logic nasa `TableComponent` (shared). `key: "EmailRecipient"` = sabihan yung table na gamit yan bilang module name para sa endpoints (ex: `EmailRecipient/Read`, `EmailRecipient/Create`).

---

## 🗄️ Ang isang table mo

```
Table: EmailRecipients
──────────────────────────────────────────
Id                  INT  PK  auto-increment
email               NVARCHAR
segment             NVARCHAR
IsActive            BIT          ← soft delete flag
CreatedByUserId     INT
CreatedDate         DATETIME
UpdatedByUserId     INT    NULL
UpdatedDate         DATETIME NULL
DeletedByUserId     INT    NULL
DeletedDate         DATETIME NULL
RestoredByUserId    INT    NULL
RestoredDate        DATETIME NULL
```

---

# 📘 Lesson 1 — READ (list)

**Goal:** Pag-click ng user sa "Email Recipient" tab, magpakita ng table ng mga saved recipients. **Zero writes** — pure fetching lang.

## Flowchart

```mermaid
flowchart TD
    A["🌐 BROWSER<br/>User clicks 'Email Recipient' tab"]:::browser
    A -->|"1️⃣ Navigate to<br/>/tabs/system-setup/email-recipient"| B

    B{"🔒 TabsGuard<br/>2️⃣ parent-auth.guard.ts:60"}:::auth
    B -->|"❌ No login"| X["🚫 /login"]:::denied
    B -->|"✅"| C

    C["📄 email-recipient.component.ts<br/>3️⃣ page = {key:'EmailRecipient'}<br/>renders &lt;TableComponent&gt;"]:::view
    C --> D["📄 table.component.ts:381<br/>4️⃣ handleRead()"]:::view
    D -->|"5️⃣ GET EmailRecipient/Read<br/>?isActive=1&pageNumber=1&pageSize=10"| E

    E{"🔒 [Authorize]<br/>+ [Control(Read, EmailRecipient)]"}:::auth
    E -->|"❌"| Y["🚫 403"]:::denied
    E -->|"✅"| F

    F["🎯 CONTROLLER<br/>6️⃣ EmailRecipientController.cs:46<br/>Read(isActive, pageNumber, pageSize, filter, sort)"]:::ctrl
    F --> G["⚙️ SERVICE<br/>7️⃣ EmailRecipientService.cs:18<br/>ReadRecipients(...)"]:::svc
    G -->|"LINQ query"| H

    H["💾 EF CORE<br/>8️⃣ DbSet&lt;EmailRecipient&gt;<br/>SELECT ... WHERE IsActive=1<br/>SKIP + TAKE (pagination)"]:::dal
    H --> I[("🗄️ SQL SERVER<br/>EmailRecipients table")]:::db

    I -->|"List of rows"| H
    H -->|"List&lt;EmailRecipient&gt;"| G
    G -->|"List"| F
    F -->|"9️⃣ 200 OK JSON"| D
    D --> J["📄 VIEW<br/>🔟 render rows in grid"]:::view

    classDef browser fill:#4a90e2,stroke:#2e5f9f,color:#fff
    classDef view fill:#5dade2,stroke:#2874a6,color:#fff
    classDef auth fill:#8e44ad,stroke:#6c3483,color:#fff
    classDef denied fill:#e74c3c,stroke:#922b21,color:#fff
    classDef ctrl fill:#e67e22,stroke:#b9770e,color:#fff
    classDef svc fill:#27ae60,stroke:#1e8449,color:#fff
    classDef dal fill:#f39c12,stroke:#9a7d0a,color:#000
    classDef db fill:#c0392b,stroke:#7b241c,color:#fff
```

## 📜 Code at each step

**4️⃣5️⃣ `table.component.ts:381`** — triggers the GET
```typescript
handleRead() {
    const url = `${Environment.apiUrl + this.page["key"]}/Read`;
    //       = "...api/EmailRecipient/Read"
    const params = new HttpParams()
        .set("isActive", this.isRestore ? 0 : 1)
        .set("pageNumber", this.pageNumber)
        .set("pageSize", this.pageSize);
    this.http.get(url, { params, withCredentials: true }).subscribe({
        next: (res: any) => { this.contents = res["content"]; },
    });
}
```

**6️⃣ `EmailRecipientController.cs:44-54`** — controller
```csharp
[Authorize]
[Control(AccessType.Read, Policies.EmailRecipient)]
[HttpGet("Read")]
public async Task<IActionResult> Read(
    [FromQuery] int isActive,
    [FromQuery] int pageNumber,
    [FromQuery] int pageSize,
    [FromQuery] string? filter,
    [FromQuery] string? sort) {
    var result = await _emailRecipientService.ReadRecipients(
        isActive, pageNumber, pageSize, filter, sort);
    return StatusCode(200, _requestStatusHelper.response(
        200, true, "Success", result, null));
}
```

**7️⃣8️⃣ `EmailRecipientService.cs:18-22`** — service + EF query
```csharp
public async Task<List<EmailRecipient>> ReadRecipients(
    int isActive, int pagenumber, int pagesize,
    string? filter, string? sort) {

    var query = _context.EmailRecipients
        .Where(e => e.IsActive == (isActive == 1));

    if (!string.IsNullOrEmpty(filter))
        query = query.Where(e => e.email.Contains(filter)
                              || e.segment.Contains(filter));

    return await query
        .Skip((pagenumber - 1) * pagesize)
        .Take(pagesize)
        .ToListAsync();
}
```

## 🎓 Teaching notes
- **Bawat endpoint = isang method sa Controller** (`[HttpGet("Read")]`).
- **Controller never talks to DB directly** — lagi dumadaan sa Service.
- **LINQ translates to SQL** — yung `Where()`, `Skip()`, `Take()` nauuwi sa:
  ```sql
  SELECT * FROM EmailRecipients
  WHERE IsActive = 1
  ORDER BY Id
  OFFSET 0 ROWS FETCH NEXT 10 ROWS ONLY;
  ```
- **Pagination** = huwag mag-fetch ng lahat, fetch lang `pageSize` rows per request.

---

# 📗 Lesson 2 — CREATE (add new)

**Goal:** User clicks "Create", fills form, submits → new row in DB.

## Flowchart

```mermaid
flowchart TD
    A["🌐 User clicks ➕ Create button"]:::browser
    A --> B["📄 table.component.ts<br/>1️⃣ opens CrudModalComponent<br/>with action='Create'"]:::view
    B --> C["📝 User types:<br/>email = 'juan@apphia.com'<br/>segment = 'Contact'"]:::view
    C --> D["📄 crud-modal.component.ts<br/>2️⃣ send() builds payload<br/>{ email, segment }"]:::view
    D -->|"3️⃣ POST EmailRecipient/<br/>Create/{userId}<br/>body: { email, segment }"| E

    E{"🔒 [Authorize]<br/>+ [Control(Create,<br/>EmailRecipient)]"}:::auth
    E -->|"✅"| F

    F["🎯 CONTROLLER<br/>4️⃣ EmailRecipientController.cs:28<br/>Create(model, userId)"]:::ctrl
    F --> G["⚙️ SERVICE<br/>5️⃣ EmailRecipientService.cs:28<br/>InsertEmail(vm, userId)"]:::svc

    G --> G1["6️⃣ Build new entity:<br/>email = vm.email<br/>segment = vm.segment<br/>IsActive = true<br/>CreatedByUserId = userId<br/>CreatedDate = now"]:::svc
    G1 --> G2["7️⃣ _context.EmailRecipients.Add(entity)<br/>await SaveChangesAsync()"]:::svc

    G2 --> H["💾 EF CORE<br/>8️⃣ INSERT INTO EmailRecipients..."]:::dal
    H --> DB[("🗄️ New row inserted<br/>Id auto-generated")]:::db

    F -.audit log.-> AU["📝 EmailRecipientAudit<br/>Action='Create'<br/>Details='Created recipient: juan@apphia.com'"]:::dal

    F -->|"9️⃣ 200 OK with new entity"| D
    D --> L["✅ Toast: 'Created successfully'<br/>table.handleRead() refresh"]:::success

    classDef browser fill:#4a90e2,stroke:#2e5f9f,color:#fff
    classDef view fill:#5dade2,stroke:#2874a6,color:#fff
    classDef auth fill:#8e44ad,stroke:#6c3483,color:#fff
    classDef ctrl fill:#e67e22,stroke:#b9770e,color:#fff
    classDef svc fill:#27ae60,stroke:#1e8449,color:#fff
    classDef dal fill:#f39c12,stroke:#9a7d0a,color:#000
    classDef db fill:#c0392b,stroke:#7b241c,color:#fff
    classDef success fill:#16a085,stroke:#117a65,color:#fff
```

## 📜 Code at each step

**4️⃣ `EmailRecipientController.cs:28-42`**
```csharp
[Authorize]
[Control(AccessType.Create, Policies.EmailRecipient)]
[HttpPost("Create/{userId}")]
public async Task<IActionResult> Create(
    [FromBody] EmailRecipientViewModel model, int userId) {
    var result = await _emailRecipientService.InsertEmail(model, userId);
    await _auditService.CreateLog(new EmailRecipientAudit {
        Action = "Create",
        Details = "Created email recipient: " + model.email
    }, HttpContext.User);
    return StatusCode(200, _requestStatusHelper.response(
        200, true, "Email Recipient created successfully", result, null));
}
```

**5️⃣6️⃣7️⃣ `EmailRecipientService.cs:28-33`**
```csharp
public async Task<EmailRecipient> InsertEmail(
    EmailRecipientViewModel vm, int userId) {
    var entity = new EmailRecipient {
        email = vm.email,
        segment = vm.segment,
        IsActive = true,
        CreatedByUserId = userId,
        CreatedDate = DateTime.Now
    };
    _context.EmailRecipients.Add(entity);
    await _context.SaveChangesAsync();
    return entity;
}
```

## 🎓 Teaching notes
- **`[FromBody]`** = JSON body (hindi URL) yung ipapasa.
- **`[FromRoute]`** (implicit for `{userId}`) = parameter galing URL (`/Create/5`).
- **Service never trusts the ViewModel directly** — manual naming ng fields (`email = vm.email`) para walang sneaky injection.
- **Audit logging** = track kung sino gumawa, kailan, anong ginawa. Separate table.
- **`SaveChangesAsync()`** = dito pumasok yung `INSERT` sa DB. Bago pa yan, in-memory pa lahat.

---

# 📙 Lesson 3 — UPDATE (edit existing)

**Goal:** User clicks ✏️ Edit, changes a field, submits → row updated in DB.

## Flowchart

```mermaid
flowchart TD
    A["🌐 User clicks ✏️ Edit button sa row"]:::browser
    A --> B["📄 CrudModalComponent<br/>1️⃣ pre-fills form with existing<br/>email, segment"]:::view
    B --> C["📝 User changes:<br/>segment: 'Contact' → 'Newsletter'"]:::view
    C -->|"2️⃣ POST EmailRecipient/<br/>Update/{emailId}/{userId}<br/>body: { email, segment }"| D

    D{"🔒 [Authorize]<br/>+ [Control(Update)]"}:::auth
    D -->|"✅"| E

    E["🎯 CONTROLLER<br/>3️⃣ EmailRecipientController.cs:82<br/>Update(model, emailId, userId)"]:::ctrl
    E --> F["⚙️ SERVICE<br/>4️⃣ EmailRecipientService.cs:35<br/>UpdateEmail(vm, emailId, userId)"]:::svc

    F --> F1["5️⃣ FindAsync(emailId)<br/>= SELECT WHERE Id=@emailId"]:::svc
    F1 --> F2{"6️⃣ Entity<br/>exists?"}:::auth
    F2 -->|"❌ null"| F3["return false"]:::denied
    F2 -->|"✅"| F4["7️⃣ Mutate:<br/>entity.email = vm.email<br/>entity.segment = vm.segment<br/>entity.UpdatedByUserId = userId<br/>entity.UpdatedDate = now"]:::svc

    F4 --> G["💾 EF CORE<br/>8️⃣ EF tracks changes<br/>SaveChangesAsync()<br/>→ UPDATE EmailRecipients<br/>SET email=@p0, segment=@p1, ...<br/>WHERE Id=@p2"]:::dal
    G --> DB[("🗄️ Row updated")]:::db

    E -.audit.-> AU["📝 EmailRecipientAudit<br/>Action='Update'<br/>Details='Updated ID: 5'"]:::dal

    E -->|"9️⃣ 200 OK"| C
    C --> L["✅ Toast: 'Updated successfully'<br/>handleRead() refresh"]:::success

    classDef browser fill:#4a90e2,stroke:#2e5f9f,color:#fff
    classDef view fill:#5dade2,stroke:#2874a6,color:#fff
    classDef auth fill:#8e44ad,stroke:#6c3483,color:#fff
    classDef denied fill:#e74c3c,stroke:#922b21,color:#fff
    classDef ctrl fill:#e67e22,stroke:#b9770e,color:#fff
    classDef svc fill:#27ae60,stroke:#1e8449,color:#fff
    classDef dal fill:#f39c12,stroke:#9a7d0a,color:#000
    classDef db fill:#c0392b,stroke:#7b241c,color:#fff
    classDef success fill:#16a085,stroke:#117a65,color:#fff
```

## 📜 Code at each step

**3️⃣ `EmailRecipientController.cs:82-96`**
```csharp
[Authorize]
[Control(AccessType.Update, Policies.EmailRecipient)]
[HttpPost("Update/{emailId}/{userId}")]
public async Task<IActionResult> Update(
    [FromBody] EmailRecipientViewModel model, int emailId, int userId) {
    var result = await _emailRecipientService.UpdateEmail(model, emailId, userId);
    await _auditService.CreateLog(new EmailRecipientAudit {
        Action = "Update",
        Details = "Updated email recipient ID: " + emailId
    }, HttpContext.User);
    return StatusCode(200, _requestStatusHelper.response(
        200, true, "Email Recipient updated successfully", result, null));
}
```

**4️⃣5️⃣6️⃣7️⃣8️⃣ `EmailRecipientService.cs:35-41`**
```csharp
public async Task<bool> UpdateEmail(
    EmailRecipientViewModel vm, int emailId, int userId) {
    var entity = await _context.EmailRecipients.FindAsync(emailId);
    if (entity == null) return false;

    entity.email = vm.email;
    entity.segment = vm.segment;
    entity.UpdatedByUserId = userId;
    entity.UpdatedDate = DateTime.Now;

    await _context.SaveChangesAsync();
    return true;
}
```

## 🎓 Teaching notes
- **Update pattern** = `Find → Mutate → Save`. Hindi kailangan mag-manual `UPDATE` SQL — EF Core may "change tracker" na tandang-tanda kung anong property binago mo.
- **`SaveChangesAsync()`** magti-trigger ng:
  ```sql
  UPDATE EmailRecipients
  SET email=@p0, segment=@p1, UpdatedByUserId=@p2, UpdatedDate=@p3
  WHERE Id=@p4;
  ```
  **Isang `SET` clause per column na binago mo lang** — walang bulk overwrite.
- **ID validation** = `if (entity == null) return false;` — defensive check para hindi mag-crash kapag invalid ID ipinasa.

---

# 📕 Lesson 4 — DELETE (soft delete)

**Goal:** User clicks 🗑️ Delete. Pero **hindi natin dine-delete talaga yung row** — we flip `IsActive = false`. Natatago lang sa list, pero recoverable.

## Flowchart

```mermaid
flowchart TD
    A["🌐 User clicks 🗑️ Delete"]:::browser
    A --> B["📄 Confirm dialog:<br/>'Sure ka ba?'"]:::view
    B -->|"✅ Confirm"| C

    C -->|"1️⃣ POST EmailRecipient/<br/>Delete/{emailId}/{userId}"| D

    D{"🔒 [Authorize]<br/>+ [Control(Delete)]"}:::auth
    D -->|"✅"| E

    E["🎯 CONTROLLER<br/>2️⃣ EmailRecipientController.cs:98<br/>Delete(emailId, userId)"]:::ctrl
    E --> F["⚙️ SERVICE<br/>3️⃣ EmailRecipientService.cs:43<br/>DeleteEmail(emailId, userId)"]:::svc

    F --> F1["4️⃣ FindAsync(emailId)"]:::svc
    F1 --> F2["5️⃣ Mutate (SOFT DELETE):<br/>entity.IsActive = false<br/>entity.DeletedByUserId = userId<br/>entity.DeletedDate = now"]:::svc

    F2 --> G["💾 EF CORE<br/>6️⃣ UPDATE EmailRecipients<br/>SET IsActive=0, ...<br/>WHERE Id=@emailId"]:::dal
    G --> DB[("🗄️ Row still exists<br/>pero IsActive=0")]:::db

    E -.audit.-> AU["📝 EmailRecipientAudit<br/>Action='Delete'"]:::dal

    E -->|"7️⃣ 200 OK"| C
    C --> L["✅ Row disappears from main list<br/>(but stored in 'Restore' tab)"]:::success

    classDef browser fill:#4a90e2,stroke:#2e5f9f,color:#fff
    classDef view fill:#5dade2,stroke:#2874a6,color:#fff
    classDef auth fill:#8e44ad,stroke:#6c3483,color:#fff
    classDef ctrl fill:#e67e22,stroke:#b9770e,color:#fff
    classDef svc fill:#27ae60,stroke:#1e8449,color:#fff
    classDef dal fill:#f39c12,stroke:#9a7d0a,color:#000
    classDef db fill:#c0392b,stroke:#7b241c,color:#fff
    classDef success fill:#16a085,stroke:#117a65,color:#fff
```

## 📜 Code

**`EmailRecipientService.cs:43-49`**
```csharp
public async Task<bool> DeleteEmail(int emailId, int userId) {
    var entity = await _context.EmailRecipients.FindAsync(emailId);
    if (entity == null) return false;

    entity.IsActive = false;             // ← SOFT delete (not real delete)
    entity.DeletedByUserId = userId;
    entity.DeletedDate = DateTime.Now;

    await _context.SaveChangesAsync();
    return true;
}
```

## 🎓 Teaching notes
- **Soft delete** = mark as inactive instead of removing. Benefits:
  - ✅ Recoverable (Restore function)
  - ✅ Audit trail preserved (sino nag-delete, kailan)
  - ✅ Foreign keys sa ibang table hindi masisira (referential integrity)
- **Hard delete** (totoong `DELETE FROM`) = permanent. Gamitin lang sa tunay na dapat mawala (ex: temp cache).
- **Notice pattern:** Delete = same code structure ng Update. Iba lang yung fields na mina-mutate.
- **Sa Read query** may `WHERE IsActive = 1` kaya hindi lumalabas sa normal list. Sa "Restore" tab, `WHERE IsActive = 0`.

---

# 📒 Lesson 5 — RESTORE (undo soft delete)

**Goal:** User clicks "Restore" sa naka-soft-delete row. Flip `IsActive = true` ulit. **Same flow as Delete, mirror image.** — ito yung EXACT flow ng reference image mo kanina!

## Flowchart

```mermaid
flowchart TD
    A["🌐 User opens 'Restore' view<br/>(isActive=0 filter)"]:::browser
    A --> B["📄 Table shows deleted rows"]:::view
    B -->|"User clicks ♻️ Restore"| C

    C -->|"1️⃣ POST EmailRecipient/<br/>Restore/{emailId}/{userId}"| D

    D{"🔒 [Authorize]<br/>+ [Control(Restore)]"}:::auth
    D -->|"✅"| E

    E["🎯 CONTROLLER<br/>2️⃣ EmailRecipientController.cs:114<br/>Restore(emailId, userId)"]:::ctrl
    E --> F["⚙️ SERVICE<br/>3️⃣ EmailRecipientService.cs:51<br/>RestoreEmail(emailId, userId)"]:::svc

    F --> F1["4️⃣ FindAsync(emailId)"]:::svc
    F1 --> F2["5️⃣ Mutate (UN-DELETE):<br/>entity.IsActive = true<br/>entity.RestoredByUserId = userId<br/>entity.RestoredDate = now"]:::svc

    F2 --> G["💾 EF CORE<br/>6️⃣ UPDATE EmailRecipients<br/>SET IsActive=1, ...<br/>WHERE Id=@emailId"]:::dal
    G --> DB[("🗄️ Row IsActive=1 ulit")]:::db

    E -.audit.-> AU["📝 EmailRecipientAudit<br/>Action='Restore'"]:::dal

    E -->|"7️⃣ 200 OK"| C
    C --> L["✅ Restored!<br/>Row returns to main list"]:::success

    classDef browser fill:#4a90e2,stroke:#2e5f9f,color:#fff
    classDef view fill:#5dade2,stroke:#2874a6,color:#fff
    classDef auth fill:#8e44ad,stroke:#6c3483,color:#fff
    classDef ctrl fill:#e67e22,stroke:#b9770e,color:#fff
    classDef svc fill:#27ae60,stroke:#1e8449,color:#fff
    classDef dal fill:#f39c12,stroke:#9a7d0a,color:#000
    classDef db fill:#c0392b,stroke:#7b241c,color:#fff
    classDef success fill:#16a085,stroke:#117a65,color:#fff
```

## 📜 Code

**`EmailRecipientService.cs:51-57`**
```csharp
public async Task<bool> RestoreEmail(int emailId, int userId) {
    var entity = await _context.EmailRecipients.FindAsync(emailId);
    if (entity == null) return false;

    entity.IsActive = true;              // ← Un-delete
    entity.RestoredByUserId = userId;
    entity.RestoredDate = DateTime.Now;

    await _context.SaveChangesAsync();
    return true;
}
```

## 🎓 Teaching notes
- **Mirror ng Delete**. Parehong shape, iba lang yung value (`true` vs `false`) at tracking columns (`Restored*` vs `Deleted*`).
- **Consistency pattern** — bawat write operation sa Apphia follows this shape: `Find → Mutate → SaveChangesAsync`.

---

# 🧭 Cheat sheet — MVC flow for any CRUD operation

```
┌─────────────────────────────────────────────────────────────┐
│  1. View (Angular)                                          │
│     └─> HTTP request (GET / POST) sent to API               │
│                                                             │
│  2. Guard / Authorize attribute                             │
│     └─> "Is this user allowed?"                             │
│                                                             │
│  3. Controller method                                       │
│     └─> Match route, extract parameters, call service       │
│         └─> [HttpGet("Read")]       → Read                  │
│         └─> [HttpPost("Create/...")]→ Create                │
│         └─> [HttpPost("Update/...")]→ Update                │
│         └─> [HttpPost("Delete/...")]→ Delete                │
│         └─> [HttpPost("Restore/...")]→ Restore              │
│                                                             │
│  4. Service method (business logic)                         │
│     └─> Find entity (if needed)                             │
│     └─> Mutate fields                                       │
│     └─> SaveChangesAsync()                                  │
│                                                             │
│  5. EF Core (DAL)                                           │
│     └─> Translate to SQL                                    │
│                                                             │
│  6. Database                                                │
│     └─> Execute SQL, return result                          │
│                                                             │
│  7. Response bubbles back                                   │
│     └─> Service → Controller → HTTP 200 JSON → View         │
│                                                             │
│  8. View re-renders / shows toast / refreshes table         │
└─────────────────────────────────────────────────────────────┘
```

---

# 🎓 What's next after EmailRecipient?

Kapag **kabisadong-kabisado** na nila yung flow na ito, saka mo ipakilala yung mga advanced na Apphia features in order:

| Level | Feature | New concept introduced |
|-------|---------|------------------------|
| 1 | **EmailRecipient** | ⭐ Basic CRUD + MVC layers |
| 2 | **ProductCategory** | + Foreign keys relationship |
| 3 | **Product** | + File upload (image handling) |
| 4 | **Workflow** | + Parent/child tables (approvers) |
| 5 | **SectionFormatting** | + Workflow + approval + email + versioning |

Simulan mo simple → mahirap. **Wag mag-skip**. Yung mga students na inuna ang SectionFormatting kaagad ay magugulat sa complexity kasi walang foundation.

---

# 📂 Files referenced sa guide na ito

| Layer | File |
|-------|------|
| **Model** | `Apphia_Website_API/Repository/Model/SystemSetup/EmailRecipient.cs` |
| **ViewModel** | `Apphia_Website_API/Repository/ViewModel/SystemSetup/EmailRecipientViewModel.cs` |
| **Controller** | `Apphia_Website_API/Controllers/SystemSetup/EmailRecipientController.cs` |
| **Service** | `Apphia_Website_API/Repository/Service/SystemSetup/EmailRecipientService.cs` |
| **DbContext** | `Apphia_Website_API/Repository/DatabaseContext.cs` |
| **View (page)** | `Apphia_Website_Admin/src/app/features/tabs/system-setup/email-recipient/email-recipient.component.ts` |
| **View (reusable)** | `Apphia_Website_Admin/src/app/components/table/table.component.ts` |
| **Auth guard** | `Apphia_Website_Admin/src/app/guards/parent-auth.guard.ts` |

---

**Happy teaching!** 🎓 Kung may confusion yung student, balikan lang yung cheat sheet — same shape lagi yung CRUD. ✅
