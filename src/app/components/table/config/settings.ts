// =============== USER MANAGEMENT =============== //
export const ROLE = (isRestore: boolean): string[] => {
    return !isRestore ? ["Code", "Name", "Description"] : ["Code", "Name", "Description", "Deleted By", "Deleted Date"];
};
export const USER_ACCOUNT = (isRestore: boolean): string[] => {
    return !isRestore
        ? ["Employee Number", "Name", "Role", "Expiry Date", "Is Locked"]
        : ["Employee Number", "Name", "Role", "Expiry Date", "Is Locked", "Deleted By", "Deleted Date"];
};

// =============== SYSTEM SETUP =============== //
export const SECTION_FORMATTING = (isRestore: boolean): string[] => {
    return !isRestore
        ? ["Section", "Description", "Sequence Order", "Approval Status"]
        : ["Section", "Description", "Sequence Order", "Approval Status", "Deleted By", "Deleted Date"];
};
export const EMAIL_RECIPIENT = (isRestore: boolean): string[] => {
    return !isRestore
        ? ["Email", "Segment"]
        : ["Email", "Segment", "Created By", "Created Date", "Deleted By", "Deleted Date"];
};

// =============== TRANSACTION =============== //
export const CONTACT = (isRestore: boolean): string[] => {
    return !isRestore
        ? ["Inquiry", "Name", "Email", "Contact No"]
        : ["Inquiry", "Name", "Email", "Contact No", "Deleted By", "Deleted Date"];
};
export const WORK_FLOW_PROCESS = (isRestore: boolean): string[] => {
    return !isRestore
        ? ["Workflow Name", "Description", "Status", "Approval Type"]
        : ["Workflow Name", "Description", "Status", "Approval Type", "Deleted By", "Deleted Date"];
};

// =============== MANAGE CONTENT =============== //
export const PRODUCTS = (isRestore: boolean): string[] => {
    return !isRestore
        ? ["Name", "Description", "Category"]
        : ["Name", "Description", "Category", "Deleted By", "Deleted Date"];
};
export const PRODUCT_CATEGORIES = (isRestore: boolean): string[] => {
    return !isRestore
        ? ["Name", "Description", "Sort Order"]
        : ["Name", "Description", "Sort Order", "Deleted By", "Deleted Date"];
};
export const GALLERY_ALBUMS = (isRestore: boolean): string[] => {
    return !isRestore
        ? ["Name", "Description", "Sort Order"]
        : ["Name", "Description", "Sort Order", "Deleted By", "Deleted Date"];
};
export const GALLERY_PHOTOS = (isRestore: boolean): string[] => {
    return !isRestore
        ? ["Caption", "Album", "Sort Order"]
        : ["Caption", "Album", "Sort Order", "Deleted By", "Deleted Date"];
};

// =============== System Security =============== //
export const SETUP_SECURITY = ["Failed Attempts", "Lock Timeout in Minutes", "Disable Time Out"];

export const SETTINGS = (key: string, isRestore: boolean): string[] => {
    switch (key) {
        case "Role":
            return ROLE(isRestore);
        case "User Account":
            return USER_ACCOUNT(isRestore);
        case "Section Formatting":
            return SECTION_FORMATTING(isRestore);
        case "Email Recipient":
            return EMAIL_RECIPIENT(isRestore);
        case "Contact":
            return CONTACT(isRestore);
        case "Workflow Process":
            return WORK_FLOW_PROCESS(isRestore);
        case "Products":
            return PRODUCTS(isRestore);
        case "Product Categories":
            return PRODUCT_CATEGORIES(isRestore);
        case "Gallery Albums":
            return GALLERY_ALBUMS(isRestore);
        case "Gallery Photos":
            return GALLERY_PHOTOS(isRestore);
        case "System Security":
            return SETUP_SECURITY;
        default:
            return [];
    }
};
