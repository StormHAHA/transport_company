import Panel from '../components/ui/Panel.jsx'

function Shot({ file, caption }) {
  return (
    <figure className="my-3">
      <img src={'/manual/' + file} alt={caption} onError={(e) => (e.currentTarget.style.display = 'none')} />
      <figcaption>{caption}</figcaption>
    </figure>
  )
}

const sections = [
  ['login', 'Signing in'],
  ['menu', 'Menu and permissions'],
  ['tables', 'Working with tables'],
  ['docs', 'Documents'],
  ['analytics', 'Analytics'],
  ['admin', 'Administration'],
  ['password', 'Changing the password'],
  ['settings', 'Settings and language'],
  ['errors', 'Possible errors'],
]

export default function ManualEn() {
  return (
    <Panel title="User manual">
      <div className="prose max-w-3xl text-ink dark:prose-invert prose-headings:text-ink prose-a:text-accent prose-strong:text-ink prose-th:text-ink prose-td:text-ink">
        <nav className="not-prose rounded-lg bg-surface-2 px-4 py-3 [&_a]:text-accent [&_a:hover]:underline [&_ol]:mt-1 [&_ol]:list-decimal [&_ol]:pl-6">
          <strong>Contents</strong>
          <ol>
            {sections.map(([id, title]) => (
              <li key={id}>
                <a href={'#' + id}>{title}</a>
              </li>
            ))}
          </ol>
        </nav>

        <h3 id="login">1. Signing in</h3>
        <ol>
          <li>Open the application address (http://localhost:8080 by default).</li>
          <li>Enter the login and password given by the director and press “Sign in” or Enter.</li>
          <li>On error you will see “Invalid login or password”. Check the keyboard layout and Caps Lock.</li>
        </ol>
        <Shot file="login.png" caption="Figure — Sign-in window" />

        <h3 id="menu">2. Menu and permissions</h3>
        <p>
          The menu is built from your role permissions: you see only the items you have access to. The “Add”, “Edit” and
          “Delete” buttons appear only if your role is allowed to do so.
        </p>
        <table>
          <thead>
            <tr>
              <th>Role</th>
              <th>Access</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Director</td>
              <td>all tables, documents, analytics, users, roles and permissions, audit log</td>
            </tr>
            <tr>
              <td>Dispatcher</td>
              <td>waybills, routes, intermediate stops, waybill inspections; viewing requests and reference data; vehicle matching and trip estimate; analytics</td>
            </tr>
            <tr>
              <td>Mechanic</td>
              <td>vehicles and their cargo assignment; viewing makes, models, vehicle and cargo types</td>
            </tr>
            <tr>
              <td>Account manager</td>
              <td>customers, contracts, requests, cargo; vehicle matching and trip estimate; analytics</td>
            </tr>
            <tr>
              <td>HR manager</td>
              <td>employees, employment record entries, driving licences, personnel reference data</td>
            </tr>
          </tbody>
        </table>
        <p>To log out press “Log out” in the top right corner or choose “Log out” in the “Misc” menu.</p>
        <Shot file="menu.png" caption="Figure — Menu with an open submenu" />

        <h3 id="tables">3. Working with tables</h3>
        <ul>
          <li>
            <b>Viewing.</b> Choose a table in the menu. Linked records are shown by name instead of codes.
          </li>
          <li>
            <b>Sorting.</b> Click a column header: ▲ ascending, again — ▼ descending, a third time — no sorting.
          </li>
          <li>
            <b>Search.</b> Type text into “Search” — all fields are searched, including names of linked records.
          </li>
          <li>
            <b>Adding</b> — the “+ Add” button or the Insert key. Fields are pre-filled with default values (today’s date,
            status “новая”, etc.). Required fields are marked with “*”.
          </li>
          <li>
            <b>Editing</b> — select a row and press “Edit”, Enter or double-click the row.
          </li>
          <li>
            <b>Deleting</b> — select a row and press “Delete” or the Delete key, then confirm.
          </li>
          <li>
            <b>Export CSV</b> saves the current table to a file that opens in Excel.
          </li>
        </ul>
        <Shot file="table.png" caption="Figure — Table window" />
        <Shot file="record.png" caption="Figure — Editing a record" />

        <h3 id="docs">4. Documents</h3>
        <ol>
          <li>Choose a document in the “Documents” menu. A ready-made query appears in the text field.</li>
          <li>If needed, change the values in the WHERE clause (document number, dates, status).</li>
          <li>Press “Run” (Ctrl+Enter). The result appears in a table.</li>
          <li>Press “Export CSV” to save the document to a file.</li>
        </ol>
        <p>Queries are read-only: data cannot be changed from the document window.</p>
        <Shot file="document.png" caption="Figure — “Waybill” document" />

        <h3 id="analytics">5. Analytics</h3>
        <ol>
          <li>In the “Analytics” menu choose “Dashboard”. Key figures are at the top, six charts below.</li>
          <li>Set the period in “From” and “to” or press “All time”, “This year”, “Last 3 months”.</li>
          <li>“Refresh” reloads data from the database. “Auto refresh” reloads it every 30 seconds.</li>
          <li>Each chart has “Table” (the same data as a table), “PNG” (save the image) and “CSV” (save the data).</li>
        </ol>
        <p>The “Fleet condition” chart shows the current state and does not depend on the period.</p>
        <Shot file="analytics.png" caption="Figure — Analytics dashboard" />

        <h3 id="admin">6. Administration</h3>
        <ul>
          <li>
            “Users” — create an account (login, full name, role, password), change the role, block it (clear “Active”)
            and reset the password. You cannot delete or block yourself.
          </li>
          <li>“Roles” and “Role permissions” — which menu items a role sees and which actions (R, W, E, D) it may perform. New permissions apply at once: the menu and buttons update without reloading the page, for other users when they return to the app window.</li>
          <li>“Audit log” — sign-ins, data changes, executed queries and errors. Read-only.</li>
        </ul>
        <Shot file="users.png" caption="Figure — Users" />

        <h3 id="password">7. Changing the password</h3>
        <p>
          “Change password” in the “Misc” menu: enter the old password, the new one (at least 6 characters) and repeat it. Passwords
          are stored in the database only as hashes.
        </p>
        <Shot file="password.png" caption="Figure — Changing the password" />

        <h3 id="settings">8. Settings and language</h3>
        <p>
          “Settings” in the “Misc” menu: interface language (Русский / English), font size, font (sans-serif, serif, monospace), light
          or dark theme, background colour. Changes apply immediately and are remembered by the browser. “Reset settings”
          restores the defaults. Database content (cities, people, statuses) is shown as stored and is not translated.
        </p>

        <h3 id="errors">9. Possible errors</h3>
        <table>
          <thead>
            <tr>
              <th>Message</th>
              <th>Cause and solution</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Invalid login or password</td>
              <td>Check the keyboard layout and Caps Lock.</td>
            </tr>
            <tr>
              <td>Please log in</td>
              <td>The session has expired (8 hours). Sign in again.</td>
            </tr>
            <tr>
              <td>Insufficient permissions</td>
              <td>Your role is not allowed to do this. Contact the director.</td>
            </tr>
            <tr>
              <td>A record with this value already exists</td>
              <td>The field must be unique (plate number, INN). Change the value.</td>
            </tr>
            <tr>
              <td>Cannot delete: the record is referenced by other tables</td>
              <td>Delete or change the linked records first (for example, employees of this city).</td>
            </tr>
            <tr>
              <td>Plate number format…, INN must be 10 or 12 digits…</td>
              <td>The value does not match the format. Correct the field as suggested.</td>
            </tr>
            <tr>
              <td>Query error: … read-only</td>
              <td>Only SELECT queries are allowed in the document window.</td>
            </tr>
            <tr>
              <td>No data for the selected period</td>
              <td>There are no records for this period. Widen it or press “All time”.</td>
            </tr>
            <tr>
              <td>Period start is after period end</td>
              <td>Swap the “From” and “to” dates.</td>
            </tr>
            <tr>
              <td>Server is unavailable</td>
              <td>The backend is not running or there is no connection. Start the server and reload the page.</td>
            </tr>
          </tbody>
        </table>
      </div>
    </Panel>
  )
}
