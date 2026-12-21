-- The sheet now fetches recent leads itself every hour (hourlyCheck in google-sheet/Code.gs)
select cron.unschedule('leads-sheet-resync');
