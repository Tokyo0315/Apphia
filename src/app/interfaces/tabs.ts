export interface TabItem {
    label: string;
    icon: string;
    link?: string;
    children?: TabItem[];
    show?: boolean;
}
