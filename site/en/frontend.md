# Layout, routes and locales

Decide whether a page needs a fixed route or a menu entry granted to specific roles.

## Register a list page

1. Find `order/test` in `navigationViews` in `admin/src/platform/navigation.ts`. Its component key maps to a lazy import.
2. Compare the path, key and list permission with `server/src/modules/order/test.menu.json`. Check the menu tree returned by `GET /admin/session/menu` after sign-in. Registering a component alone does not grant access.
3. Look in `admin/src/router/modules/` for fixed routes such as the home page and workflow editor. Bind create, edit and export controls to their respective generated permissions.

## Test the layout

Add matching keys to `zh-CN.yaml` and `en.yaml` in `admin/locales`. Switch to English to check wrapping, dialog labels and action columns. Collapse the sidebar and check icon alignment and pending-task badges. Check selected rows, errors and table headers in dark mode.

For blank pages, check the component key, menu, route and response in order. For a missing menu on one account, start with [access](./access).

[Find a component by feature](./views)
