import {
  createClient,
  type SupabaseClient,
} from "@supabase/supabase-js";
import configService from "../utils/config.service";
import { Logger } from "../logger/logger";

const Status = Object.freeze({
  DISCONNECTED: "disconnected",
  CONNECTED: "connected",
  ERROR: "error",
});

export class DatabaseUnavailableError extends Error {
  constructor(message = "La base de datos no está disponible.") {
    super(message);
    this.name = "DatabaseUnavailableError";
  }
}

export interface DatabaseProvider {
  connect(): Promise<SupabaseClient>;
  checkConnection(client: SupabaseClient): Promise<void>;
}

export class SupabaseDatabaseProvider implements DatabaseProvider {
  private client: SupabaseClient | null = null;
  private status: string = Status.DISCONNECTED;

  async connect(): Promise<SupabaseClient> {
    if (this.status === Status.CONNECTED && this.client) {
      return this.client;
    }

    try {
      const supabaseUrl = configService.SUPABASE_URL;
      const supabaseKey = configService.SUPABASE_KEY;

      if (!supabaseUrl || !supabaseKey) {
        throw new DatabaseUnavailableError(
          "Faltan las variables de configuración de Supabase."
        );
      }

      this.client = createClient(supabaseUrl, supabaseKey);
      this.status = Status.CONNECTED;

      Logger.info("Supabase client initialized successfully.");

      return this.client;
    } catch (error: unknown) {
      this.status = Status.ERROR;

      Logger.error(
        `Error connecting to Supabase: ${
          error instanceof Error ? error.message : String(error)
        }`
      );

      if (error instanceof DatabaseUnavailableError) {
        throw error;
      }

      throw new DatabaseUnavailableError();
    }
  }

  async checkConnection(client: SupabaseClient): Promise<void> {
    try {
      const { error } = await client
        .from("Blog")
        .select("id")
        .limit(1);

      if (error) {
        throw new Error(error.message);
      }

      this.status = Status.CONNECTED;
    } catch (error: unknown) {
      this.status = Status.ERROR;

      Logger.error(
        `Database health check failed: ${
          error instanceof Error ? error.message : String(error)
        }`
      );

      throw new DatabaseUnavailableError();
    }
  }
}

export class MockDatabaseProvider implements DatabaseProvider {
  private readonly client = createClient(
    "http://localhost",
    "mock-key"
  );

  async connect(): Promise<SupabaseClient> {
    return this.client;
  }

  async checkConnection(): Promise<void> {
    // Mock: nothing to check.
  }
}

export function createDatabaseProvider(): DatabaseProvider {
  return process.env.DATABASE_PROVIDER === "mock"
    ? new MockDatabaseProvider()
    : new SupabaseDatabaseProvider();
}
