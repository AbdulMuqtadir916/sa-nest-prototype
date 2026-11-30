/*
 * SA Nest UI: the one import for every component.  import { Button, StatusBadge } from "@/components/ui";
 *
 * Arc components (src/components/arc) are themed by src/design-system/tokens.css and re-exported here,
 * some under SA Nest names (MetricCard → KpiCard, SortableDataTable → DataTable).
 * SA Nest components (this folder) cover what Arc doesn't: carbon data, status, scope, plan limits.
 * Documented live at /design-system.
 */

/* ── Actions ── */
export { Button, type ButtonProps, type ButtonVariant, type ButtonSize } from "@/components/arc/button/button";
export { IconButton, type IconButtonProps } from "./icon-button";
export { DropdownMenu, type DropdownItem } from "@/components/arc/dropdown-menu/dropdown-menu";

/* ── Form ── */
export { Input, type InputProps } from "@/components/arc/input/input";
export { PasswordField } from "@/components/arc/password-field/password-field";
export { NumberField, type NumberFieldProps } from "@/components/arc/number-field/number-field";
export { Textarea } from "@/components/arc/textarea/textarea";
export { Select, type SelectProps } from "@/components/arc/select/select";
export { Combobox, type ComboboxOption } from "@/components/arc/combobox/combobox";
export { SearchField } from "@/components/arc/search-field/search-field";
export { DatePicker } from "@/components/arc/date-picker/date-picker";
export { Checkbox } from "@/components/arc/checkbox/checkbox";
export { Switch } from "@/components/arc/switch/switch";
export { RadioGroup } from "@/components/arc/radio-group/radio-group";
export { RadioCards, type RadioCardOption } from "@/components/arc/radio-cards/radio-cards";
export { default as SegmentedControl, type Segment } from "@/components/arc/segmented-control/segmented-control";
export { FileDropzone, type FileDropzoneItem } from "@/components/arc/file-dropzone/file-dropzone";
export { PictureRadio, type PictureOption } from "./picture-radio";
export { AssetPicker, type AssetOption } from "./asset-picker";

/* ── Navigation ── */
export { Tabs, TabsList, TabsTrigger, TabsContent, type TabsVariant } from "@/components/arc/tabs/tabs";
export { Breadcrumb, type BreadcrumbItem } from "@/components/arc/breadcrumb/breadcrumb";
export { Pagination } from "@/components/arc/pagination/pagination";
export { UserMenu } from "@/components/arc/user-menu/user-menu";

/* ── Data display ── */
export { MetricCard as KpiCard, type MetricCardProps as KpiCardProps } from "@/components/arc/metric-card/metric-card";
export { SortableDataTable as DataTable, type DataColumn } from "@/components/arc/sortable-data-table/sortable-data-table";
export { FilterToolbar, FilterMenu, type FilterChip, type FilterField } from "@/components/arc/filter-toolbar/filter-toolbar";
export { Badge, type BadgeTone } from "@/components/arc/badge/badge";
export { Avatar } from "@/components/arc/avatar/avatar";
export { AvatarGroup } from "@/components/arc/avatar-group/avatar-group";
export { Timeline, type TimelineEvent } from "@/components/arc/timeline/timeline";
export { AnimatedCounter } from "@/components/arc/animated-counter/animated-counter";
export { StatusBadge, STATUSES, type Status } from "./status-badge";
export { EstimatedBadge } from "./estimated-badge";
export { PictureTile } from "./picture-tile";
export { TaskColumns, type TaskItem } from "./task-columns";
export { ScopeTag } from "./scope-tag";
export { EmissionValue, formatAmount, formatQuantity } from "./emission-value";
export { ScopeSplit } from "./scope-split";
export { StackedBarChart, type StackedBar } from "./stacked-bar-chart";

/* ── Progress and limits ── */
export { Progress } from "@/components/arc/progress/progress";
export { CompletenessMeter } from "./completeness-meter";
export { UsageMeter } from "@/components/arc/usage-meter/usage-meter";
export { LimitMeter } from "./limit-meter";
export { Stepper, type StepperStep } from "@/components/arc/stepper/stepper";
export { OnboardingChecklist, type OnboardingStep } from "@/components/arc/onboarding-checklist/onboarding-checklist";

/* ── Feedback ── */
export { Alert, type AlertTone } from "@/components/arc/alert/alert";
export { ReadOnlyNotice, type ReadOnlyReason } from "./read-only-notice";
export { default as Toast } from "@/components/arc/toast/toast";
export { Skeleton } from "@/components/arc/skeleton/skeleton";
export { EmptyState } from "@/components/arc/empty-state/empty-state";

/* ── Overlays ── */
export { Dialog, DialogTrigger, DialogContent, DialogClose } from "@/components/arc/dialog/dialog";
export { Drawer, DrawerTrigger, DrawerContent, DrawerClose } from "@/components/arc/drawer/drawer";
export { Popover, PopoverTrigger, PopoverContent, PopoverClose } from "@/components/arc/popover/popover";
export { Tooltip } from "@/components/arc/tooltip/tooltip";
export { FullViewModal } from "./full-view-modal";

/* ── Layout ── */
export { Panel } from "./panel";
