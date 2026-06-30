from django.apps import AppConfig
import os


class NexusConfig(AppConfig):
    name = 'nexus'

    def ready(self):
            # Ne pokreći scheduler ako je u reloaderu ILI ako je pokrenut iz cleanup skripte
            if os.environ.get('RUN_MAIN') == 'true' and os.environ.get('SKIP_SCHEDULER') != 'true':
                try:
                    from nexus.views.scheduler import start_scheduler
                    start_scheduler()
                except ImportError:
                    print("Scheduler nije pronadjen.")
