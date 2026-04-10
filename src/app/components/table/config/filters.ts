// =============== USER MANAGEMENT =============== //
export const ROLE: string = `[Name, Code, Description]`;
export const USER_ACCOUNT: string = `[Employee Number, Name, Role]`;

// =============== SYSTEM SETUP =============== //
export const SECTION_FORMATTING: string = `[Section, Description]`;
export const EMAIL_RECIPIENT: string = `["Email", "Segment"]`;

// =============== TRANSACTION =============== //
export const CONTACT: string = `[Inquiry, Name, Email, Contact No]`;
export const WORK_FLOW_PROCESS: string = `[Workflow Name, Description, Status, Approval Type]`;

// =============== MANAGE CONTENT =============== //
export const PRODUCT: string = `[Name, Description, Category]`;
export const PRODUCT_CATEGORY: string = `[Name, Description]`;
export const GALLERY_ALBUM: string = `[Name, Description]`;
export const GALLERY: string = `[Caption, Album]`;


export const FILTERS: Record<string, string> = {
    // USER MANAGEMENT
    Role: ROLE,
    "User Account": USER_ACCOUNT,

    // SYSTEM SETUP
    "Section Formatting": SECTION_FORMATTING,
    "Email Recipient": EMAIL_RECIPIENT,

    // TRANSACTIONS
    Contact: CONTACT,
    "Workflow Process": WORK_FLOW_PROCESS,

    // MANAGE CONTENT
    Product: PRODUCT,
    "Product Category": PRODUCT_CATEGORY,
    "Gallery Albums": GALLERY_ALBUM,
    Gallery: GALLERY,
};
