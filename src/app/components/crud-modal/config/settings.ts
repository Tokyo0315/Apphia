import { Environment } from "../../../../environments/environment";

const today = new Date();
const formatted = today.toISOString().split("T")[0]; // "2025-09-24"

// =============== USER MANAGEMENT =============== //
export const ROLE_SETTINGS = [
    { label: "Role Information", type: "title", class: "col-span-12" },
    {
        key: "code",
        label: "Code",
        placeholder: "",
        type: "text",
        required: true,
        secret: "small-text",
        class: "col-span-12 sm:col-span-6",
        min: 3,
        max: 50,
    },
    {
        key: "name",
        label: "Name",
        placeholder: "",
        type: "text",
        required: true,
        class: "col-span-12 sm:col-span-6",
        min: 3,
        max: 50,
    },
    {
        key: "description",
        label: "Description",
        placeholder: "",
        type: "textarea",
        secret: "long-text",
        class: "col-span-12",
        max: 150,
    },
];
export const ROLE_POLICY_SETTINGS = [
    {
        key: "role",
        label: "Role",
        controls: [
            { key: "create", label: "Create" },
            { key: "read", label: "Read" },
            { key: "update", label: "Update" },
            { key: "delete", label: "Delete" },
            { key: "restore", label: "Restore" },
        ],
    },
    {
        key: "user_account",
        label: "User Account",
        controls: [
            { key: "create", label: "Create" },
            { key: "read", label: "Read" },
            { key: "update", label: "Update" },
            { key: "delete", label: "Delete" },
            { key: "restore", label: "Restore" },
        ],
    },
    {
        key: "section_formatting",
        label: "Section Formatting",
        controls: [
            { key: "create", label: "Create" },
            { key: "read", label: "Read" },
            { key: "update", label: "Update" },
            { key: "delete", label: "Delete" },
            { key: "restore", label: "Restore" },
        ],
    },
    {
        key: "workflow",
        label: "Workflow",
        controls: [
            { key: "create", label: "Create" },
            { key: "read", label: "Read" },
            { key: "update", label: "Update" },
            { key: "delete", label: "Delete" },
            { key: "restore", label: "Restore" },
        ],
    },
    {
        key: "email_recipient",
        label: "Email Recipient",
        controls: [
            { key: "create", label: "Create" },
            { key: "read", label: "Read" },
            { key: "update", label: "Update" },
            { key: "delete", label: "Delete" },
            { key: "restore", label: "Restore" },
        ],
    },
    {
        key: "products",
        label: "Products",
        controls: [
            { key: "create", label: "Create" },
            { key: "read", label: "Read" },
            { key: "update", label: "Update" },
            { key: "delete", label: "Delete" },
            { key: "restore", label: "Restore" },
        ],
    },
    {
        key: "product_categories",
        label: "Product Categories",
        controls: [
            { key: "create", label: "Create" },
            { key: "read", label: "Read" },
            { key: "update", label: "Update" },
            { key: "delete", label: "Delete" },
            { key: "restore", label: "Restore" },
        ],
    },
    {
        key: "gallery_albums",
        label: "Gallery Albums",
        controls: [
            { key: "create", label: "Create" },
            { key: "read", label: "Read" },
            { key: "update", label: "Update" },
            { key: "delete", label: "Delete" },
            { key: "restore", label: "Restore" },
        ],
    },
    {
        key: "gallery_photos",
        label: "Gallery Photos",
        controls: [
            { key: "create", label: "Create" },
            { key: "read", label: "Read" },
            { key: "update", label: "Update" },
            { key: "delete", label: "Delete" },
            { key: "restore", label: "Restore" },
        ],
    },
    {
        key: "contact",
        label: "Contact",
        controls: [
            // { key: "create", label: "Create" },
            { key: "read", label: "Read" },
            // { key: "update", label: "Update" },
            { key: "delete", label: "Delete" },
            { key: "restore", label: "Restore" },
        ],
    },
    {
        key: "audit_trail",
        label: "Audit Trail",
        controls: [
            // { key: "create", label: "Create" },
            { key: "read", label: "Read" },
            // { key: "update", label: "Update" },
            // { key: "delete", label: "Delete" },
            // { key: "restore", label: "Restore" },
        ],
    },
];
export const USER_ACCOUNT = (options: any) => [
    // EMPLOYEE INFORMATION
    { label: "Employee Information", type: "title", class: "col-span-12" },
    {
        key: "employeeNumber",
        label: "Employee Number",
        placeholder: "",
        type: "text",
        required: true,
        secret: "number",
        class: "col-span-12",
        min: 7,
        max: 15,
    },
    {
        key: "givenName",
        label: "Given Name",
        placeholder: "",
        type: "text",
        required: true,
        class: "col-span-12 sm:col-span-4",
        min: 2,
        max: 50,
    },
    {
        key: "middleName",
        label: "Middle Name",
        placeholder: "",
        type: "text",
        required: false,
        class: "col-span-12 sm:col-span-4",
        min: 2,
        max: 50,
    },
    {
        key: "lastName",
        label: "Last Name",
        placeholder: "",
        type: "text",
        required: true,
        class: "col-span-12 sm:col-span-4",
        min: 2,
        max: 50,
    },
    {
        key: "email",
        label: "Email",
        placeholder: "",
        type: "email",
        required: true,
        class: "col-span-12 sm:col-span-6",
        min: 10,
        max: 150,
    },
    { type: "space", class: "col-span-6" },
    { type: "space", class: "col-span-12" },

    // LOGIN INFORMATION
    { label: "Login Information", type: "title", class: "col-span-12" },
    {
        key: "roleId",
        label: "Role",
        placeholder: "",
        type: "select",
        required: true,
        class: "col-span-12 sm:col-span-6",
        options,
    },
    // {
    //     key: "expiryDate",
    //     label: "Expiry Date",
    //     placeholder: "",
    //     type: "date",
    //     required: true,
    //     class: "col-span-12 sm:col-span-6",
    //     min: formatted,
    // },
];

// =============== SYSTEM SETUP =============== //
export const SECTION_FORMATTING = [
    {
        key: "tab",
        label: "Section",
        placeholder: "",
        type: "select",
        required: true,
        class: "col-span-12",
        options: [
            { key: "Landing", label: "Landing" },
            { key: "Solutions - Home Grown Solutions", label: "Solutions - Home Grown Solutions" },
            { key: "Solutions - Partnered Solutions", label: "Solutions - Partnered Solutions" },
            { key: "Services", label: "Services" },
            { key: "About", label: "About" },
            { key: "News And Insights", label: "News And Insights" },
        ],
    },
    {
        key: "name",
        label: "Description",
        placeholder: "",
        type: "text",
        required: true,
        class: "col-span-12",
        min: 3,
        max: 150,
    },
    {
        key: "tabOrder",
        label: "Sequence Order",
        placeholder: "",
        type: "number",
        required: true,
        class: "col-span-12",
        step: 1,
        min: 1,
        max: 50,
    },
];
export const EMAIL_RECIPIENT = [
    {
        key: "email",
        label: "Email",
        placeholder: "",
        type: "email",
        required: true,
        class: "col-span-12",
        min: 10,
        max: 150,
    },
    // Sender
    {
        key: "segment",
        label: "Segment",
        placeholder: "",
        type: "select",
        required: true,
        class: "col-span-12",
        options: [
            { key: "Contact", label: "Contact" },
        ],
    },
];
export const SETUP_SECURITY = [
    // {
    //     key: "seconds_interval",
    //     label: "Seconds Interval",
    //     placeholder: "",
    //     type: "text",
    //     required: true,
    //     class: "col-span-12 sm:col-span-4",
    // },
    {
        key: "failedAttempts",
        label: "Failed Attempts",
        placeholder: "",
        type: "number",
        required: true,
        class: "col-span-12 sm:col-span-4",
        step: 1,
        min: 1,
        max: 5,
    },
    {
        key: "lockTimeoutinMinutes",
        label: "Lock Timeout in Minutes",
        placeholder: "",
        type: "number",
        required: true,
        class: "col-span-12 sm:col-span-4",
        step: 1,
        min: 1,
        max: 60,
    },
    {
        key: "disableTimeOut",
        label: "Disable Time Out",
        placeholder: "",
        type: "select",
        required: true,
        class: "col-span-12 sm:col-span-4",
        options: [
            { key: false, label: "False" },
            { key: true, label: "True" },
        ],
    },
];

// =============== MANAGE CONTENT =============== //
export const PRODUCTS = (options: any) => [
    { label: "Product Information", type: "title", class: "col-span-12" },
    {
        key: "name",
        label: "Name",
        placeholder: "",
        type: "text",
        required: true,
        class: "col-span-12",
        min: 2,
        max: 200,
    },
    {
        key: "description",
        label: "Description",
        placeholder: "",
        type: "textarea",
        secret: "long-text",
        class: "col-span-12",
        max: 500,
    },
    {
        key: "productCategoryId",
        label: "Category",
        placeholder: "",
        type: "select",
        required: true,
        class: "col-span-12",
        options,
    },
    {
        key: "image",
        label: "Image",
        placeholder: "",
        type: "image",
        required: false,
        class: "col-span-12",
        accept: "image/*",
    },
];
export const PRODUCT_CATEGORIES = [
    { label: "Category Information", type: "title", class: "col-span-12" },
    {
        key: "name",
        label: "Name",
        placeholder: "",
        type: "text",
        required: true,
        class: "col-span-12",
        min: 2,
        max: 200,
    },
    {
        key: "description",
        label: "Description",
        placeholder: "",
        type: "textarea",
        secret: "long-text",
        class: "col-span-12",
        max: 500,
    },
    {
        key: "sortOrder",
        label: "Sort Order",
        placeholder: "",
        type: "number",
        required: false,
        class: "col-span-12",
        step: 1,
        min: 1,
        max: 999,
    },
];
export const GALLERY_ALBUMS = [
    { label: "Album Information", type: "title", class: "col-span-12" },
    {
        key: "name",
        label: "Name",
        placeholder: "",
        type: "text",
        required: true,
        class: "col-span-12",
        min: 2,
        max: 200,
    },
    {
        key: "description",
        label: "Description",
        placeholder: "",
        type: "textarea",
        secret: "long-text",
        class: "col-span-12",
        max: 500,
    },
    {
        key: "sortOrder",
        label: "Sort Order",
        placeholder: "",
        type: "number",
        required: false,
        class: "col-span-12",
        step: 1,
        min: 1,
        max: 999,
    },
    {
        key: "thumbnail",
        label: "Thumbnail",
        placeholder: "",
        type: "image",
        required: false,
        class: "col-span-12",
        accept: "image/*",
    },
];
export const GALLERY_PHOTOS = (options: any) => [
    { label: "Photo Information", type: "title", class: "col-span-12" },
    {
        key: "caption",
        label: "Caption",
        placeholder: "",
        type: "text",
        required: false,
        class: "col-span-12",
        max: 500,
    },
    {
        key: "galleryAlbumId",
        label: "Album",
        placeholder: "",
        type: "select",
        required: false,
        class: "col-span-12",
        options,
    },
    {
        key: "sortOrder",
        label: "Sort Order",
        placeholder: "",
        type: "number",
        required: false,
        class: "col-span-12",
        step: 1,
        min: 1,
        max: 999,
    },
    {
        key: "image",
        label: "Image",
        placeholder: "",
        type: "image",
        required: false,
        class: "col-span-12",
        accept: "image/*",
    },
];

// =============== WORKFLOW PROCESS =============== //
export const WORKFLOW_PROCESS_APPROVERS = [
    {
        key: "approverName",
        label: "Approver Name",
        placeholder: "",
        type: "text",
        required: true,
        class: "col-span-12 sm:col-span-4",
        min: 2,
        max: 124,
    },
    {
        key: "emailAddress",
        label: "Email Address",
        placeholder: "",
        type: "text",
        required: true,
        class: "col-span-12 sm:col-span-4",
    },
    {
        key: "approvalOrder",
        label: "Approval Order",
        placeholder: "",
        type: "number",
        required: true,
        class: "col-span-12 sm:col-span-4",
        step: 1,
        min: 1,
        max: 10,
    },
];
export const WORKFLOW_PROCESS = [
    { label: "Workflow General Information", type: "title", class: "col-span-12" },
    {
        key: "workflowName",
        label: "Workflow Name",
        placeholder: "",
        type: "text",
        required: true,
        class: "col-span-12",
        min: 1,
        max: 200,
    },
    {
        key: "description",
        label: "Description",
        placeholder: "",
        type: "text",
        required: false,
        class: "col-span-12",
        max: 500,
    },
    {
        key: "approvalType",
        label: "Approval Type",
        placeholder: "",
        type: "radio",
        required: true,
        class: "col-span-12",
        options: [
            { key: "Serial", label: "Serial" },
            { key: "Parallel", label: "Parallel" },
            { key: "Custom", label: "Custom" },
        ],
    },
    { label: "Approver Details", type: "title", class: "col-span-12" },
    {
        key: "workflowApprovers",
        type: "array",
        array: [],
        item: WORKFLOW_PROCESS_APPROVERS,
        class: "col-span-12",
    },
];

export const CONTACT = [
    {
        key: "firstName",
        label: "Given Name",
        placeholder: "",
        type: "text",
        required: true,
        class: "col-span-12 sm:col-span-6",
    },
    {
        key: "lastName",
        label: "Last Name",
        placeholder: "",
        type: "text",
        required: true,
        class: "col-span-12 sm:col-span-6",
    },
    {
        key: "email",
        label: "Email",
        placeholder: "",
        type: "email",
        required: true,
        class: "col-span-12 sm:col-span-6",
    },
    {
        key: "contactNo",
        label: "Contact No",
        placeholder: "",
        type: "text",
        required: true,
        class: "col-span-12 sm:col-span-6",
    },
    {
        key: "inquiry",
        label: "Inquiry",
        placeholder: "",
        type: "text",
        required: true,
        class: "col-span-12",
    },
    {
        key: "message",
        label: "Message",
        placeholder: "",
        type: "textarea",
        required: true,
        class: "col-span-12",
    },
];

export const SETTINGS = (key: string, options: any): any[] => {
    switch (key) {
        case "Role":
            return ROLE_SETTINGS;
        case "Role Policy":
            return ROLE_POLICY_SETTINGS;
        case "User Account":
            return USER_ACCOUNT(options);
        case "Section Formatting":
            return SECTION_FORMATTING;
        case "Email Recipient":
            return EMAIL_RECIPIENT;
        case "System Security":
            return SETUP_SECURITY;
        case "Products":
            return PRODUCTS(options);
        case "Product Categories":
            return PRODUCT_CATEGORIES;
        case "Gallery Albums":
            return GALLERY_ALBUMS;
        case "Gallery Photos":
            return GALLERY_PHOTOS(options);
        case "Contact":
            return CONTACT;
        case "Workflow Process":
            return WORKFLOW_PROCESS;
        default:
            return [];
    }
};
