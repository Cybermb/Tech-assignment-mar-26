# Conference booking system

## Installation

1. Run installation script `bun run setup`
2. Copy environment variables `cp .env.example .env`

## Running application

Start application with `bun run start`

## Running tests

Run tests with `bun run test`

## Using API

### POST `/create-user`

Creates a user to be used for registration with given input

```
{
    "name": "user",
    "email": "test@example.no",
    "mobile": 40506070,
    "mobileCountryCode": "+47"
}
```

### POST `/create-workshop`

Creates a workshop with given input

```
{
    "name": "workshop 1",
    "date": "2026-03-18T14:58:59+00:00",
    "priceCents": 10000
}
```

### POST `/register-workshop`

Registers specific user for a workshop list. Max 3 workshops at the time. Then creates a payment that must be completed for a user to be added to workshop participant list.

```
{
    "userId": "paymentId",
    "workshopIds": ["workshopId1", "workshopId2"]
}
```

### POST `/complete-payment`

Completes a specific payment, then processes user from waitlist to workshop participant list.

```
{
    "paymentId": "paymentId",
    "success": true
}
```

### GET `/get-participants/workshopId`

Retrieves list of participants for a given workshop.

### POST `/cancel-participation`

Cancels participation for a given workshop and user, issues refund based on current and workshop date

```
{
    "userId": "userId",
    "workshopId": "workshopId"
}
```

# Hjemmeoppgave: Konferansepåmeldingssystem

## Om oppgaven

Vi bruker denne oppgaven til å bli kjent med hvordan du tenker og jobber. Vi er mest interessert i:

1. **Webteknologi-kompetanse** — API-design, dataintegritet, feilhåndtering, concurrency
2. **Evne til å bygge fleksible systemer** — krav endrer seg, og vi vil se kode som tåler det

Bruk det språket og de verktøyene du er sterkest i.

> **Heads up:** I et oppfølgingsintervju kommer vi til å be deg endre et av kravene og diskutere hvordan koden din håndterer det. Design med det i bakhodet.

## Problemet

En teknologikonferanse håndterer påmeldinger manuelt via regneark. Det fører til overbooking av workshops, tapte påmeldinger og rot med refusjoner. Bygg et API som løser dette.

## Krav

**Påmelding:**

- Deltakere registrerer seg med: navn, e-post, telefon, firma (valgfritt), og eventuelle kostholdbehov
- Ved påmelding velger deltakeren inntil 3 workshops
- Hver workshop har begrenset kapasitet (hardkod gjerne, f.eks. 30 plasser)
- Er en workshop full, settes deltakeren på venteliste for den workshopen
- Systemet sporer betalingsstatus (betalt / venter / refundert) — ingen faktisk betalingsintegrasjon

**Avbestilling:**

- Deltakere kan avbestille sin påmelding
- Refusjonsbeløp avhenger av tid til konferansen:
    - Mer enn 30 dager: 100%
    - 14–30 dager: 50%
    - Under 14 dager: 0%
- Avbestilling frigjør workshop-plasser som tilbys neste person på ventelisten

**Concurrency:**

- To personer som prøver å ta den siste plassen i en workshop samtidig — bare én skal få den. Forklar løsningen din i designdokumentet.

## Leveranser

1. **GitHub-repo** med:
    - README med kjøreinstruksjoner
    - Fornuftig kodestruktur
    - Database-oppsett (migrasjoner, script, eller lignende)

2. **Tester** for det du mener er viktigst å teste

3. **Designdokument** (kort, gjerne markdown i repoet):
    - Hvordan du modellerte domenet
    - Hvordan du håndterte concurrency
    - Avveininger du tok
    - Hva du ville gjort med mer tid

## Hva vi ikke trenger

- Betalingsintegrasjon — spor bare status
- Ekte e-post — logg er nok
- Autentisering — anta internt admin-API
- Web-UI — API er nok
- Docker — kjøreinstruksjoner holder

## Tidsramme

Maks **4–5 kvelder**. Vi vil heller se et gjennomtenkt delsett enn en hastet komplett løsning. Bruk designdokumentet til å beskrive det du ikke rakk.

## Spørsmål?

Lag en issue i repoet eller send e-post til peder@anteo.no.

---

Lykke til!
