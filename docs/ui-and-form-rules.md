# UI and form rules for B2 Transport

Follow these for every new or changed page. They are the owner's choices.

## Forms

- Mobile number: use `PhoneInput` (`src/components/PhoneInput.tsx`). Fixed `+91` box on the left in gray-50, exactly 10 digits, starting with 6-9.
- Email, name, driving licence, vehicle number, load capacity: use the rules in `src/lib/validators.ts`, in the form and again in the API. Do not write new regular expressions in a component.
- PIN: use `PinInput` (`src/components/PinInput.tsx`), which has a show/hide eye button.
- Required fields show a red star. A `.form-label` inside a `<label>` with a `required` control gets it from `globals.css`. A required group gets `required-mark` on its heading. Optional fields say "(optional)".
- Drafts: what the user typed must survive until it is saved. Use `useDraft` (`src/lib/useDraft.ts`) on every add form and call `clear()` after a successful save.
  - Never store a PIN, password or token in a draft.
  - Do not use drafts on edit forms.

## Header and navigation

- Header links go to pages only, never to a section of the home page: Home, Shifting Van & Rates, Find a Van, Register Van.
- Phones: a row of small plain-text links under the header, scrolling sideways. No boxes or pills.
- Phones: the header stays short. Scrolling down hides the logo row; scrolling up brings it back. The call bar and links stay.
- "Find a Van" has a quick link to "Register Van". The home page has quick links to both.

## Admin

- Notifications live in the header bell only (`NotificationBell.tsx`), with push alerts that work on the lock screen through the installed app.
- Pages should look clean: summary cards, one toolbar, compact rows and a helpful empty state.

## Partner vans

- A registration is saved and shown on the website at once. There is no approval step; the admin can hide a van.
- Never show the driver's name, phone, licence, address or vehicle number publicly. Bookings go through B2 Transport's number.
