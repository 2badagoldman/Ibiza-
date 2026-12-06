# branch `social` (IBIZA Viral Signal snapshot)
Read live by https://ibizadj.app/api/vsig?op=board (admin 📡 Viral Signal). Edit social/data.py, run it, push THIS branch only. Never merge into main.

Facebook page + auto-post health (Dec 6 2026): the refresh task saves raw Metricool results to a scratch dir, runs
`python3 -I social/mc_build.py <dir>` (writes facebook.json + autopost.json), then `python3 -I social/data.py`. See mc_build.py header.
